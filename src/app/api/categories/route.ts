import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { requireSession, UnauthenticatedError } from '@/lib/auth/session';
import { AuthorizationError } from '@/lib/authorization/errors';
import { requireRole } from '@/lib/authorization/roles';

const POINTS_MESSAGE = 'Puan 0 ile 1000 arasında bir tam sayı olmalı';
const createCategorySchema = z.object({
  name: z.string('Kategori adı gerekli').trim().min(1, 'Kategori adı gerekli').max(160, 'Kategori adı en fazla 160 karakter olabilir'),
  points: z.number(POINTS_MESSAGE).int(POINTS_MESSAGE).min(0, POINTS_MESSAGE).max(1000, POINTS_MESSAGE),
  description: z.string().trim().max(500, 'Açıklama en fazla 500 karakter olabilir').nullish(),
});

export async function GET() {
  try {
    await requireSession();
    const categories = await db.pointCategory.findMany({
      orderBy: { name: 'asc' },
    });
    return NextResponse.json(categories);
  } catch (error) {
    if (error instanceof UnauthenticatedError) {
      return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
    }

    console.error('Error fetching categories:', error);
    return NextResponse.json({ error: 'Puan baremleri alınamadı' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireSession();
    requireRole(user, ['admin', 'dekan', 'baskan']);

    const { name, points, description } = createCategorySchema.parse(await request.json());

    const category = await db.pointCategory.create({
      data: { name, points, description: description || null },
    });

    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    if (error instanceof UnauthenticatedError) {
      return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
    }
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ error: error.code }, { status: 403 });
    }
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'VALIDATION_ERROR', message: error.issues[0].message }, { status: 400 });
    }

    console.error('Error creating category:', error);
    return NextResponse.json({ error: 'Barem eklenemedi' }, { status: 500 });
  }
}
