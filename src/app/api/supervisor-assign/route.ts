import { after, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { addSupervisor, examMarker, mailSupervisor, resolveExamCategory, sameDayExamDuties } from '@/features/calendar/server/supervision';
import { assertNoActiveExamDuty, lockExam } from '@/features/calendar/server/exam-duties';
import { TaskServiceError, taskErrorStatus } from '@/features/tasks/server/errors';
import { requireSession, UnauthenticatedError } from '@/lib/auth/session';
import type { SessionUser } from '@/lib/auth/session-repository';
import { assertDepartmentAccess } from '@/lib/authorization/department';
import { AuthorizationError } from '@/lib/authorization/errors';
import { requireRole } from '@/lib/authorization/roles';

export async function POST(request: Request) {
  try {
    const user = await requireSession();
    requireRole(user, ['admin', 'dekan', 'baskan']);

    const body = await request.json();
    const { examId, categoryId } = body;

    if (!examId) {
      return NextResponse.json({ error: 'Sınav bilgisi gerekli' }, { status: 400 });
    }

    // The exam is read, its free slots counted and the assignees written under the exam lock (spec 3.0), so two
    // managers assigning at once cannot overfill it.
    const outcome = await db.$transaction(async (tx) => {
      const exam = await lockExam(tx, examId);

      if (!exam) {
        return NextResponse.json({ error: 'Sınav bulunamadı' }, { status: 404 });
      }
      assertDepartmentAccess(user, exam.department as SessionUser['department']);

      const needed = exam.requiredSupervisors - exam.supervisors.length;
      if (needed <= 0) {
        return NextResponse.json({ message: 'Bu sınav için yeterli gözetmen zaten atanmış', exam }, { status: 200 });
      }

      // Get eligible assistants (ar.gör + temsilci) of the exam's department, lowest points first.
      // Dekan/başkan are excluded - they are not supervised staff.
      const assistants = await tx.researchAssistant.findMany({
        where: { isActive: true, department: exam.department, role: { in: ['user', 'admin'] } },
        orderBy: { totalPoints: 'asc' },
      });

      const existingSupervisorIds = exam.supervisors.map(s => s.assistantId);
      // People who already declined this exam are not picked again automatically.
      const declined = await tx.task.findMany({
        where: { source: 'auto_assigned', status: 'rejected', notes: { startsWith: examMarker(exam.id) } },
        select: { assistantId: true },
      });
      const declinedIds = declined.map(d => d.assistantId);
      const availableAssistants = assistants.filter(a => !existingSupervisorIds.includes(a.id) && !declinedIds.includes(a.id));

      // Check weekly schedule conflicts
      const dayMap: Record<string, number> = {
        'Pazartesi': 1, 'Salı': 2, 'Çarşamba': 3, 'Perşembe': 4, 'Cuma': 5, 'Cumartesi': 6, 'Pazar': 7,
      };
      const examDayNum = dayMap[exam.day] || 0;
      const [examStart, examEnd] = parseTimeSlot(exam.timeSlot);

      const eligibleAssistants: typeof assistants = [];
      for (const assistant of availableAssistants) {
        if (examStart !== null && examEnd !== null && examDayNum > 0) {
          const schedules = await tx.weeklySchedule.findMany({
            where: { assistantId: assistant.id, dayOfWeek: examDayNum },
          });
          let hasConflict = false;
          for (const sched of schedules) {
            const [sStart, sEnd] = parseTimeSlot(sched.timeSlot);
            if (sStart !== null && sEnd !== null) {
              if (examStart < sEnd && examEnd > sStart) {
                hasConflict = true;
                break;
              }
            }
          }
          if (!hasConflict) {
            eligibleAssistants.push(assistant);
          }
        } else {
          eligibleAssistants.push(assistant);
        }
      }

      // Skip people who already hold this course or an overlapping exam that day; others may take a second exam.
      const duties = await sameDayExamDuties(exam, eligibleAssistants.map((assistant) => assistant.id));
      const blocked = new Set(duties
        .filter((duty) => {
          const [dStart, dEnd] = parseTimeSlot(duty.hoursWorked || '');
          return duty.sameCourse || (examStart !== null && examEnd !== null && dStart !== null && dEnd !== null && examStart < dEnd && examEnd > dStart);
        })
        .map((duty) => duty.assistantId));
      const toAssign = eligibleAssistants.filter((assistant) => !blocked.has(assistant.id)).slice(0, needed);

      if (toAssign.length === 0) {
        return NextResponse.json({
          message: 'Uygun araş gör bulunamadı. Tüm araş görlerin programında çakışma var.',
          assigned: 0,
        }, { status: 200 });
      }

      const category = await resolveExamCategory(exam, categoryId);
      if (categoryId && !category) {
        return NextResponse.json({ error: 'BAD_REQUEST', message: 'Seçilen barem bulunamadı' }, { status: 400 });
      }
      const secondExam = toAssign.filter((assistant) => duties.some((duty) => duty.assistantId === assistant.id)).map((assistant) => assistant.name);

      // All or nothing: supervisor rows, tasks and notifications are written in this transaction, so a failure for
      // one assignee leaves nobody half-assigned. Mail is scheduled only after the commit, and goes out one by one.
      const assignments: { assistantId: string; name: string }[] = [];
      const notifications: Awaited<ReturnType<typeof addSupervisor>>['notification'][] = [];
      const mails: Array<() => Promise<void>> = [];
      for (const assistant of toAssign) await assertNoActiveExamDuty(tx, exam.id, assistant.id);
      for (const assistant of toAssign) {
        const { message, taskId, notification } = await addSupervisor({ exam, assistant, actorId: user.id, category, deferNotification: true }, tx);
        notifications.push(notification);
        mails.push(() => mailSupervisor(assistant, message, taskId, exam.department));
        assignments.push({ assistantId: assistant.id, name: assistant.name });
      }
      await tx.notification.createMany({ data: notifications });
      return { assignments, mails, secondExam };
    }, { timeout: 20_000 });
    if (outcome instanceof NextResponse) return outcome;
    const { assignments, mails, secondExam } = outcome;
    // E-mail goes out after the response is sent; the manager does not wait for SMTP.
    after(async () => { for (const send of mails) await send(); });

    const updatedExam = await db.exam.findUnique({
      where: { id: examId },
      include: { supervisors: { include: { assistant: { select: { id: true, name: true } } } } },
    });

    return NextResponse.json({
      message: `${assignments.length} gözetmen atandı; kabul etmeleri bekleniyor${secondExam.length ? `. Bu gün başka sınavı da olanlar: ${secondExam.join(', ')}` : ''}`,
      assignments,
      exam: updatedExam,
    });
  } catch (error) {
    if (error instanceof UnauthenticatedError) {
      return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
    }
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ error: error.code }, { status: 403 });
    }
    if (error instanceof TaskServiceError) {
      return NextResponse.json({ error: error.code, message: error.message }, { status: taskErrorStatus(error) });
    }

    console.error('Error assigning supervisors:', error);
    return NextResponse.json({ error: 'Gözetmenler atanamadı' }, { status: 500 });
  }
}

function parseTimeSlot(timeSlot: string): [number | null, number | null] {
  const match = timeSlot.match(/(\d{1,2}):(\d{2})\s*[-–]\s*(\d{1,2}):(\d{2})/);
  if (!match) return [null, null];
  const start = parseInt(match[1]) * 60 + parseInt(match[2]);
  const end = parseInt(match[3]) * 60 + parseInt(match[4]);
  return [start, end];
}
