import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireSession, UnauthenticatedError } from '@/lib/auth/session';
import type { SessionUser } from '@/lib/auth/session-repository';
import { assertDepartmentAccess } from '@/lib/authorization/department';
import { AuthorizationError } from '@/lib/authorization/errors';
import { isManager, requireRole } from '@/lib/authorization/roles';
import { isTaskResponseNotification } from '@/features/notifications/types';

export async function GET(request: Request) {
  try {
    const user = await requireSession();
    const { searchParams } = new URL(request.url);
    const unreadOnly = searchParams.get('unread') === 'true';

    const where = {
      assistantId: user.id,
      ...(unreadOnly ? { isRead: false } : {}),
    };

    const notifications = await db.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { assistant: { select: { id: true, name: true } } },
      take: 50,
    });

    const unreadCount = await db.notification.count({
      where: { assistantId: user.id, isRead: false },
    });

    const taskIds = isManager(user)
      ? [...new Set(notifications.flatMap(({ type, relatedId }) => isTaskResponseNotification(type) && relatedId ? [relatedId] : []))]
      : [];
    if (!taskIds.length) return NextResponse.json({ notifications, unreadCount });

    const tasks = await db.task.findMany({
      where: {
        id: { in: taskIds },
        ...(user.role === 'dekan' ? {} : { assistant: { department: user.department } }),
      },
      select: { id: true, assistant: { select: { department: true } } },
    });
    const taskDepartments = new Map(tasks.map(({ id, assistant }) => [id, assistant.department]));

    return NextResponse.json({
      unreadCount,
      notifications: notifications.map((item) => {
        if (!isTaskResponseNotification(item.type) || !item.relatedId) return item;
        const taskDepartment = taskDepartments.get(item.relatedId);
        return taskDepartment === 'GMIM' || taskDepartment === 'DUIM' ? { ...item, taskDepartment } : item;
      }),
    });
  } catch (error) {
    if (error instanceof UnauthenticatedError) {
      return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
    }

    console.error('Error fetching notifications:', error);
    return NextResponse.json({ error: 'Bildirimler alınamadı' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireSession();
    requireRole(user, ['admin', 'dekan', 'baskan']);

    const body = await request.json();
    const { title, message, type, assistantId, relatedId } = body;

    if (!title || !message || !assistantId) {
      return NextResponse.json({ error: 'Başlık, mesaj ve kişi bilgisi gerekli' }, { status: 400 });
    }

    const assistant = await db.researchAssistant.findUnique({ where: { id: assistantId } });
    if (!assistant) {
      return NextResponse.json({ error: 'Kullanıcı bulunamadı' }, { status: 404 });
    }
    assertDepartmentAccess(user, assistant.department as SessionUser['department']);

    const notification = await db.notification.create({
      data: {
        title,
        message,
        type: type || 'info',
        assistantId,
        relatedId: relatedId || null,
      },
      include: { assistant: { select: { id: true, name: true } } },
    });

    return NextResponse.json(notification, { status: 201 });
  } catch (error) {
    if (error instanceof UnauthenticatedError) {
      return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
    }
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ error: error.code }, { status: 403 });
    }

    console.error('Error creating notification:', error);
    return NextResponse.json({ error: 'Bildirim oluşturulamadı' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const user = await requireSession();
    const body = await request.json();
    const { notificationId, markAllRead } = body;

    if (markAllRead) {
      await db.notification.updateMany({
        where: { assistantId: user.id, isRead: false },
        data: { isRead: true },
      });
      return NextResponse.json({ message: 'Tüm bildirimler okundu olarak işaretlendi' });
    }

    if (notificationId) {
      const notification = await db.notification.findUnique({ where: { id: notificationId } });
      if (!notification) {
        return NextResponse.json({ error: 'Bildirim bulunamadı' }, { status: 404 });
      }
      if (notification.assistantId !== user.id) {
        return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });
      }

      await db.notification.update({
        where: { id: notificationId },
        data: { isRead: true },
      });
      return NextResponse.json({ message: 'Bildirim okundu olarak işaretlendi' });
    }

    return NextResponse.json({ error: 'Bildirim bilgisi gerekli' }, { status: 400 });
  } catch (error) {
    if (error instanceof UnauthenticatedError) {
      return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
    }

    console.error('Error updating notification:', error);
    return NextResponse.json({ error: 'Bildirim güncellenemedi' }, { status: 500 });
  }
}
