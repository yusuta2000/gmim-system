import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import * as XLSX from 'xlsx';
import { requireSession, UnauthenticatedError } from '@/lib/auth/session';
import type { SessionUser } from '@/lib/auth/session-repository';
import { assertDepartmentAccess } from '@/lib/authorization/department';
import { AuthorizationError } from '@/lib/authorization/errors';
import { requireRole } from '@/lib/authorization/roles';
import { fairShareOf, rankPeople } from '@/features/points/rank';
import { readPeriodTasks } from '@/features/points/server/period-tasks';
import { formatDay } from '@/lib/format';

export async function GET(request: Request) {
  try {
    const user = await requireSession();
    requireRole(user, ['admin', 'dekan', 'baskan']);

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'tasks';
    const department = (searchParams.get('department') || user.department) as SessionUser['department'];
    assertDepartmentAccess(user, department);

    const wb = XLSX.utils.book_new();

    if (type === 'tasks') {
      const tasks = await db.task.findMany({
        where: department ? { assistant: { department } } : {},
        orderBy: { date: 'desc' },
        include: { assistant: true, category: true },
      });
      const data = tasks.map(t => ({
        'No': t.number,
        'Araş Gör': t.assistant?.name || '',
        'Görev': t.description,
        'Tarih': new Date(t.date).toLocaleDateString('tr-TR'),
        'Saat': t.hoursWorked || '',
        'Puan': t.points,
        'Kategori': t.category?.name || '',
        'Kaynak': t.source === 'auto_assigned' ? 'Otomatik' : t.source === 'import' ? 'İçe Aktarma' : t.source === 'temsilci_assigned' ? 'Temsilci' : 'Kendi Bildirimi',
        'Durum': t.status === 'approved' ? 'Onaylı' : t.status === 'pending' ? 'Bekliyor' : 'Reddedildi',
        'Notlar': t.notes || '',
      }));
      const ws = XLSX.utils.json_to_sheet(data);
      ws['!cols'] = [{ wch: 5 }, { wch: 22 }, { wch: 35 }, { wch: 12 }, { wch: 14 }, { wch: 6 }, { wch: 20 }, { wch: 15 }, { wch: 10 }, { wch: 20 }];
      XLSX.utils.book_append_sheet(wb, ws, 'Görevler');
    }

    if (type === 'ranking') {
      const assistants = await db.researchAssistant.findMany({
        where: department ? { department, role: { in: ['admin', 'user'] } } : {},
        orderBy: { totalPoints: 'asc' },
        include: { permanentDuties: true },
      });
      // Same rank as the points table; passive people are listed last with no rank.
      const ranks = new Map(rankPeople(assistants).map((entry) => [entry.id, entry.rank]));
      // The screen's numbers (ADR-0025): the same equal share and the same "this period"; never worked out again here.
      const fair = fairShareOf(assistants);
      const period = await readPeriodTasks(department, [...ranks.keys()]);
      // Ranked people by rank, then unranked ones in the order they came (Array.sort is stable).
      const ordered = [...assistants].sort((a, b) => {
        const rankA = ranks.get(a.id);
        const rankB = ranks.get(b.id);
        if (rankA === undefined || rankB === undefined) return (rankA === undefined ? 1 : 0) - (rankB === undefined ? 1 : 0);
        return rankA - rankB;
      });
      const data = ordered.map((a) => {
        const inOrder = ranks.has(a.id);
        const thisPeriod = period.byPerson.get(a.id);
        return {
        'Sıra': ranks.get(a.id) ?? '',
        'Ad Soyad': a.name,
        'E-posta': a.email,
        'Fakülte': a.faculty,
        'Bölüm': a.department,
        'Toplam Puan': a.totalPoints,
        'Eşit Paydan Sapma': fair?.deviations.get(a.id) ?? '',
        'Bu Dönem Görev': inOrder ? thisPeriod?.count ?? 0 : '',
        'Son Görev': inOrder && thisPeriod?.last ? formatDay(thisPeriod.last, 'list') : '',
        'Durum': a.isActive ? 'Aktif' : 'Pasif',
        'Rol': a.role === 'admin' ? 'Temsilci' : 'Araş Gör',
        'Daimi Görevler': a.permanentDuties.map(d => d.name).join(', '),
        };
      });
      const ws = XLSX.utils.json_to_sheet(data);
      ws['!cols'] = [{ wch: 5 }, { wch: 22 }, { wch: 25 }, { wch: 8 }, { wch: 8 }, { wch: 12 }, { wch: 16 }, { wch: 14 }, { wch: 12 }, { wch: 8 }, { wch: 10 }, { wch: 40 }];
      XLSX.utils.book_append_sheet(wb, ws, 'Görevlendirme sırası');
    }

    if (type === 'exams') {
      const exams = await db.exam.findMany({
        where: department ? { department } : {},
        orderBy: { date: 'desc' },
        include: { supervisors: { include: { assistant: true } } },
      });
      const data = exams.map(e => ({
        'Ders Kodu': e.courseCode,
        'Ders Adı': e.courseName,
        'Öğr. Üyesi': e.instructor,
        'Tarih': new Date(e.date).toLocaleDateString('tr-TR'),
        'Gün': e.day,
        'Saat': e.timeSlot,
        'Gözetmen Sayısı': `${e.supervisors.length}/${e.requiredSupervisors}`,
        'Gözetmenler': e.supervisors.map(s => s.assistant.name).join(', '),
        'Notlar': e.notes || '',
      }));
      const ws = XLSX.utils.json_to_sheet(data);
      ws['!cols'] = [{ wch: 10 }, { wch: 30 }, { wch: 20 }, { wch: 12 }, { wch: 12 }, { wch: 14 }, { wch: 14 }, { wch: 35 }, { wch: 20 }];
      XLSX.utils.book_append_sheet(wb, ws, 'Sınavlar');
    }

    const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    return new NextResponse(buf, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${department.toLowerCase()}_${type}_${new Date().toISOString().slice(0, 10)}.xlsx"`,
      },
    });
  } catch (error) {
    if (error instanceof UnauthenticatedError) {
      return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
    }
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ error: error.code }, { status: 403 });
    }

    console.error('Error exporting Excel:', error);
    return NextResponse.json({ error: 'Excel oluşturma hatası' }, { status: 500 });
  }
}
