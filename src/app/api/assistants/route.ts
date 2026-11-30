import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireSession, UnauthenticatedError } from '@/lib/auth/session';
import type { SessionUser } from '@/lib/auth/session-repository';
import { assertDepartmentAccess } from '@/lib/authorization/department';
import { AuthorizationError } from '@/lib/authorization/errors';
import { requireRole } from '@/lib/authorization/roles';

export async function GET(request: Request) {
  try {
    const user = await requireSession();
    // ADR-0002: contact details and recent tasks of others are manager-only.
    requireRole(user, ['admin', 'baskan', 'dekan']);
    const { searchParams } = new URL(request.url);
    const department = (searchParams.get('department') || user.department) as SessionUser['department'];
    assertDepartmentAccess(user, department);

    const assistants = await db.researchAssistant.findMany({
      where: { OR: [{ department }, { role: 'dekan' }] },
      orderBy: { order: 'asc' },
      include: {
        tasks: {
          orderBy: { date: 'desc' },
          take: 5,
        },
        permanentDuties: {
          orderBy: { order: 'asc' },
        },
        pendingDutyChanges: {
          where: { status: 'pending' },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    // Strip password material from response for security
    const sanitized = assistants.map(({ password: _, passwordHash: __, ...rest }) => rest);
    return NextResponse.json(sanitized);
  } catch (error) {
    if (error instanceof UnauthenticatedError) {
      return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
    }
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ error: error.code }, { status: 403 });
    }

    console.error('Error fetching assistants:', error);
    return NextResponse.json({ error: 'Failed to fetch assistants' }, { status: 500 });
  }
}
