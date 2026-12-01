import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireSession, UnauthenticatedError } from '@/lib/auth/session';
import type { SessionUser } from '@/lib/auth/session-repository';
import { assertDepartmentAccess } from '@/lib/authorization/department';
import { AuthorizationError } from '@/lib/authorization/errors';
import { requireRole } from '@/lib/authorization/roles';

export async function DELETE(request: Request) {
  try {
    const user = await requireSession();
    requireRole(user, ['admin', 'dekan', 'baskan']);

    const { searchParams } = new URL(request.url);
    const assistantId = searchParams.get('id');

    if (!assistantId) {
      return NextResponse.json({ error: 'ID bilgileri gerekli' }, { status: 400 });
    }

    // Counts only: loading every task row just to count it was K08.
    const assistant = await db.researchAssistant.findUnique({
      where: { id: assistantId },
      select: { id: true, name: true, role: true, department: true, _count: { select: { tasks: true, permanentDuties: true, announcements: true } } },
    });

    if (!assistant) {
      return NextResponse.json({ error: 'Kullanıcı bulunamadı' }, { status: 404 });
    }
    assertDepartmentAccess(user, assistant.department as SessionUser['department']);

    if (assistant.role === 'admin' || assistant.role === 'dekan' || assistant.role === 'baskan') {
      return NextResponse.json({ error: 'Temsilci, Dekan ve Bölüm Başkanı hesapları silinemez' }, { status: 400 });
    }

    // An announcement carries everyone's comments; removing its author would take them too. Passive keeps it all.
    if (assistant._count.announcements > 0) {
      return NextResponse.json({ error: 'Bu kişinin yazdığı duyurular var; kaldırmak yerine pasife alın.' }, { status: 409 });
    }

    // One transaction (K08): a failed step leaves the person and every record as they were, never half removed.
    await db.$transaction(async (tx) => {
      await tx.notification.deleteMany({ where: { assistantId } });
      await tx.pendingDutyChange.deleteMany({ where: { assistantId } });
      await tx.permanentDuty.deleteMany({ where: { assistantId } });
      await tx.weeklySchedule.deleteMany({ where: { assistantId } });
      await tx.examSupervisor.deleteMany({ where: { assistantId } });
      await tx.task.deleteMany({ where: { assistantId } });
      // Their comments under announcements point at them too; left in place, the last delete fails (review D9).
      await tx.announcementComment.deleteMany({ where: { authorId: assistantId } });
      await tx.researchAssistant.delete({ where: { id: assistantId } });
    });

    return NextResponse.json({ message: `${assistant.name} sistemden kaldırıldı (${assistant._count.tasks} görev, ${assistant._count.permanentDuties} daimi görev de silindi)` });
  } catch (error) {
    if (error instanceof UnauthenticatedError) {
      return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
    }
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ error: error.code }, { status: 403 });
    }

    console.error('Error removing assistant:', error);
    return NextResponse.json({ error: 'Araş gör kaldırma hatası' }, { status: 500 });
  }
}
