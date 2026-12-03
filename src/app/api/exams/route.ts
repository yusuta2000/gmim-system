import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireSession, UnauthenticatedError } from '@/lib/auth/session';
import type { SessionUser } from '@/lib/auth/session-repository';
import { assertDepartmentAccess } from '@/lib/authorization/department';
import { AuthorizationError } from '@/lib/authorization/errors';
import { isManager, requireRole } from '@/lib/authorization/roles';
import { z } from 'zod';
import { createExamSchema, departmentSchema } from '@/features/calendar/schemas';
import { EXAM_TASK_SOURCE, examMarker, linkedExamId } from '@/features/calendar/server/exam-task';
import { loadExamViews } from '@/features/calendar/server/exam-view';
import { lockExam } from '@/features/calendar/server/exam-duties';
import { assertTaskPeriodOpen } from '@/features/tasks/server/task-service';
import { TaskServiceError, taskErrorStatus } from '@/features/tasks/server/errors';

export async function GET(request: Request) {
  try {
    const user = await requireSession();
    const { searchParams } = new URL(request.url);
    const department = departmentSchema.parse(searchParams.get('department') || user.department) as SessionUser['department'];
    assertDepartmentAccess(user, department);
    // ADR-0002: an Ar.Gör sees only the exams they supervise, and nobody else's name or status on them.
    const where = isManager(user) ? { department } : { department, supervisors: { some: { assistantId: user.id } } };
    return NextResponse.json(await loadExamViews(where, user));
  } catch (error) {
    if (error instanceof UnauthenticatedError) {
      return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
    }
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ error: error.code }, { status: 403 });
    }

    console.error('Error fetching exams:', error);
    return NextResponse.json({ error: 'Sınavlar alınamadı' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireSession();
    requireRole(user, ['admin', 'dekan', 'baskan']);

    const body = await request.json();
    const requestedDepartment = departmentSchema.parse(body.department || user.department) as SessionUser['department'];
    assertDepartmentAccess(user, requestedDepartment);
    const { courseCode, courseName, instructor, date, day, timeSlot, requiredSupervisors, classroom, notes, department } = createExamSchema.parse(body);
    const dept = (department || user.department) as SessionUser['department'];
    assertDepartmentAccess(user, dept);

    const exam = await db.exam.create({
      data: {
        courseCode,
        courseName,
        instructor,
        date,
        day,
        timeSlot,
        department: dept,
        requiredSupervisors,
        classroom: classroom || null,
        notes: notes || null,
      },
    });

    return NextResponse.json(exam, { status: 201 });
  } catch (error) {
    if (error instanceof UnauthenticatedError) {
      return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
    }
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ error: error.code }, { status: 403 });
    }
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'BAD_REQUEST', issues: error.issues }, { status: 400 });
    }

    console.error('Error creating exam:', error);
    return NextResponse.json({ error: 'Sınav oluşturulamadı' }, { status: 500 });
  }
}

// Deleting an exam removes pending supervision duties (no points were given yet) but keeps accepted ones and their points.
export async function DELETE(request: Request) {
  try {
    const user = await requireSession();
    requireRole(user, ['admin', 'dekan', 'baskan']);
    const id = new URL(request.url).searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'BAD_REQUEST', message: 'Sınav seçin' }, { status: 400 });
    }
    const result = await db.$transaction(async (tx) => {
      const exam = await lockExam(tx, id);
      if (!exam) return null;
      assertDepartmentAccess(user, exam.department as SessionUser['department']);
      const tasks = await tx.task.findMany({
        where: { source: EXAM_TASK_SOURCE, notes: { startsWith: examMarker(exam.id) } },
        select: { id: true, assistantId: true, status: true, source: true, notes: true },
      });
      const linked = tasks.filter((task) => linkedExamId(task) === exam.id);
      const pending = linked.filter((task) => task.status === 'assigned');
      for (const task of pending) await assertTaskPeriodOpen(task.id, tx);
      const removed: typeof pending = [];
      for (const task of pending) {
        const { count } = await tx.task.deleteMany({ where: { id: task.id, status: 'assigned' } });
        if (count === 1) removed.push(task);
      }
      if (removed.length) {
        await tx.notification.createMany({
          data: removed.map((task) => ({
            title: 'Gözetmenlik İptal Edildi',
            message: `${exam.courseCode} - ${exam.courseName} sınavı takvimden silindi; bekleyen gözetmenlik göreviniz kaldırıldı.`,
            type: 'warning',
            assistantId: task.assistantId,
            relatedId: null,
          })),
        });
      }
      await tx.examSupervisor.deleteMany({ where: { examId: exam.id } });
      await tx.exam.delete({ where: { id: exam.id } });
      return { removedPending: removed.length, keptAccepted: linked.filter((task) => task.status === 'approved').length };
    });
    if (!result) {
      return NextResponse.json({ error: 'NOT_FOUND', message: 'Sınav bulunamadı' }, { status: 404 });
    }

    return NextResponse.json({
      ...result,
      message: `Sınav silindi. ${result.removedPending} bekleyen görev kaldırıldı${result.keptAccepted ? `, ${result.keptAccepted} kabul edilmiş görev ve puanı korundu` : ''}.`,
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
    console.error('Error deleting exam:', error);
    return NextResponse.json({ error: 'Sınav silinemedi' }, { status: 500 });
  }
}
