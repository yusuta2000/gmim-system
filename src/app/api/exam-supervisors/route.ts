import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { sendEmail } from '@/lib/email';
import { requireSession, UnauthenticatedError } from '@/lib/auth/session';
import type { SessionUser } from '@/lib/auth/session-repository';
import { assertDepartmentAccess } from '@/lib/authorization/department';
import { AuthorizationError } from '@/lib/authorization/errors';
import { requireRole } from '@/lib/authorization/roles';
import { addSupervisor, mailSupervisor, resolveExamCategory, sameDayExamDuties, sameDayWarning } from '@/features/calendar/server/supervision';
import { assertNoActiveExamDuty, findActiveExamDuties, findNewExamSupervisor, lockExamWithDepartmentAccess, removeSupervisor, supervisorCandidateWhere } from '@/features/calendar/server/exam-duties';
import { TaskServiceError, taskErrorStatus } from '@/features/tasks/server/errors';

const bodySchema = z.object({
  examId: z.string().min(1),
  assistantId: z.string().min(1),
  categoryId: z.string().min(1).optional(),
  confirm: z.boolean().optional(),
});

export async function GET(request: Request) {
  try {
    const user = await requireSession();
    requireRole(user, ['admin', 'dekan', 'baskan']);
    const examId = new URL(request.url).searchParams.get('examId');
    if (!examId) return NextResponse.json({ error: 'BAD_REQUEST' }, { status: 400 });

    const exam = await db.exam.findUnique({ where: { id: examId }, select: { id: true, department: true, date: true, courseCode: true } });
    if (!exam) return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
    assertDepartmentAccess(user, exam.department as SessionUser['department']);

    const candidates = await db.researchAssistant.findMany({ where: supervisorCandidateWhere(exam.department), select: { id: true } });
    const duties = await sameDayExamDuties(db, exam, candidates.map(({ id }) => id));
    return NextResponse.json(duties.map(({ assistantId, timeSlot }) => ({ assistantId, timeSlot })));
  } catch (error) {
    if (error instanceof UnauthenticatedError) return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
    if (error instanceof AuthorizationError) return NextResponse.json({ error: error.code }, { status: 403 });

    console.error('Error fetching supervisor availability:', error);
    return NextResponse.json({ error: 'Gözetmen uygunluğu alınamadı' }, { status: 500 });
  }
}

// Manager picks a specific supervisor for an exam; the duty waits for that person's acceptance.
export async function POST(request: Request) {
  try {
    const user = await requireSession();
    requireRole(user, ['admin', 'dekan', 'baskan']);
    const parsed = bodySchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'Sınav ve kişi seçin' }, { status: 400 });
    }

    const { examId, assistantId, categoryId, confirm } = parsed.data;
    // Checks and writes run under the exam lock, so two managers cannot fill the same slot (spec 3.0); mail goes after the commit.
    const outcome = await db.$transaction(async (tx) => {
      const exam = await lockExamWithDepartmentAccess(tx, examId, user);
      if (!exam) {
        return NextResponse.json({ error: 'NOT_FOUND', message: 'Sınav bulunamadı' }, { status: 404 });
      }
      const assistant = await findNewExamSupervisor(tx, exam, assistantId);
      if (exam.supervisors.length >= exam.requiredSupervisors) {
        return NextResponse.json({ error: 'CONFLICT', message: 'Sınavın gözetmen sayısı dolu' }, { status: 409 });
      }
      await assertNoActiveExamDuty(tx, exam.id, assistant.id);

      const category = await resolveExamCategory(tx, exam, categoryId);
      if (categoryId && !category) {
        return NextResponse.json({ error: 'BAD_REQUEST', message: 'Seçilen barem bulunamadı' }, { status: 400 });
      }

      // Warn before giving someone a second (or third) exam on the same day.
      if (!confirm) {
        const warning = await sameDayWarning(tx, exam, assistant);
        if (warning) return NextResponse.json({ error: 'CONFIRM_REQUIRED', ...warning }, { status: 409 });
      }

      const { message, subject, taskId } = await addSupervisor(tx, { exam, assistant, actorId: user.id, category });
      return { assistant, message, subject, taskId, department: exam.department };
    });
    if (outcome instanceof NextResponse) return outcome;

    const { assistant, message, subject, taskId, department } = outcome;
    await mailSupervisor(assistant, { subject, message }, taskId, department);
    return NextResponse.json({ message: `${assistant.name} gözetmen olarak eklendi; kabul etmesi bekleniyor` }, { status: 201 });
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
    console.error('Error adding supervisor:', error);
    return NextResponse.json({ error: 'Gözetmen eklenemedi' }, { status: 500 });
  }
}

// Manager takes a supervisor off an exam (spec 3.3): an accepted duty gives its points back (ADR-0008 K2).
export async function DELETE(request: Request) {
  try {
    const user = await requireSession();
    requireRole(user, ['admin', 'dekan', 'baskan']);
    const params = new URL(request.url).searchParams;
    const examId = params.get('examId');
    const assistantId = params.get('assistantId');
    if (!examId || !assistantId) {
      return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'Sınav ve kişi seçin' }, { status: 400 });
    }

    const outcome = await db.$transaction(async (tx) => {
      const exam = await lockExamWithDepartmentAccess(tx, examId, user);
      if (!exam) {
        return NextResponse.json({ error: 'NOT_FOUND', message: 'Sınav bulunamadı' }, { status: 404 });
      }
      const assistant = await tx.researchAssistant.findUnique({ where: { id: assistantId }, select: { name: true } });
      if (!assistant) {
        return NextResponse.json({ error: 'NOT_FOUND', message: 'Bu kişi bu sınavın gözetmeni değil' }, { status: 404 });
      }
      const { pointsRemoved } = await removeSupervisor(tx, { exam, assistantId });
      return { name: assistant.name, pointsRemoved };
    });
    if (outcome instanceof NextResponse) return outcome;

    const { name, pointsRemoved } = outcome;
    return NextResponse.json({ message: `${name} gözetmenlikten çıkarıldı${pointsRemoved > 0 ? ` · ${pointsRemoved} puan düşürüldü` : ''}`, pointsRemoved });
  } catch (error) {
    return supervisorError(error, 'Gözetmen çıkarılamadı');
  }
}

function supervisorError(error: unknown, fallback: string) {
  if (error instanceof UnauthenticatedError) {
    return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
  }
  if (error instanceof AuthorizationError) {
    return NextResponse.json({ error: error.code }, { status: 403 });
  }
  if (error instanceof TaskServiceError) {
    return NextResponse.json({ error: error.code, message: error.message }, { status: taskErrorStatus(error) });
  }
  console.error(fallback, error);
  return NextResponse.json({ error: fallback }, { status: 500 });
}

const replaceSchema = z.object({
  examId: z.string().min(1),
  fromAssistantId: z.string().min(1),
  toAssistantId: z.string().min(1),
  confirm: z.boolean().optional(),
});

// Manager swaps one supervisor for another (spec 3.4): removal and addition share one transaction, the mail goes after it.
export async function PUT(request: Request) {
  try {
    const user = await requireSession();
    requireRole(user, ['admin', 'dekan', 'baskan']);
    const parsed = replaceSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'Sınav ve kişileri seçin' }, { status: 400 });
    }

    const { examId, fromAssistantId, toAssistantId, confirm } = parsed.data;
    const outcome = await db.$transaction(async (tx) => {
      const exam = await lockExamWithDepartmentAccess(tx, examId, user);
      if (!exam) {
        return NextResponse.json({ error: 'NOT_FOUND', message: 'Sınav bulunamadı' }, { status: 404 });
      }
      const to = await findNewExamSupervisor(tx, exam, toAssistantId);
      const from = exam.supervisors.some((supervisor) => supervisor.assistantId === fromAssistantId)
        ? await tx.researchAssistant.findUnique({ where: { id: fromAssistantId }, select: { name: true, email: true } })
        : null;
      if (!from) {
        return NextResponse.json({ error: 'NOT_FOUND', message: 'Bu kişi bu sınavın gözetmeni değil' }, { status: 404 });
      }
      await assertNoActiveExamDuty(tx, exam.id, to.id);

      if (!confirm) {
        const warning = await sameDayWarning(tx, exam, to);
        if (warning) return NextResponse.json({ error: 'CONFIRM_REQUIRED', ...warning }, { status: 409 });
      }

      // The new person gets the barem of the removed person's live duty; without one, the exam's suggestion.
      const [oldDuty] = await findActiveExamDuties(tx, exam.id, fromAssistantId);
      const oldCategory = oldDuty?.categoryId
        ? await tx.pointCategory.findFirst({ where: { id: oldDuty.categoryId, isActive: true }, select: { id: true, name: true, points: true } })
        : null;
      const category = oldCategory ?? await resolveExamCategory(tx, exam);

      const { notice } = await removeSupervisor(tx, { exam, assistantId: fromAssistantId });
      const { message, subject, taskId } = await addSupervisor(tx, { exam, assistant: to, actorId: user.id, category });
      return { to, from, notice, message, subject, taskId, department: exam.department };
    });
    if (outcome instanceof NextResponse) return outcome;

    const { to, from, notice, message, subject, taskId, department } = outcome;
    await sendEmail(from.email, notice.title, `Merhaba ${from.name},\n\n${notice.message}`);
    await mailSupervisor(to, { subject, message }, taskId, department);
    return NextResponse.json({ message: `${from.name} yerine ${to.name} atandı; kabul etmesi bekleniyor` });
  } catch (error) {
    return supervisorError(error, 'Gözetmen değiştirilemedi');
  }
}
