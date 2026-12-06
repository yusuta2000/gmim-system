// Staging'e sahte demo veri: ekranlar dolu görünsün diye. Yalnız staging içindir.
// Varsayılan dry-run; yazmak için --commit. Tekrar çalıştırılabilir: önce eski demo-* kayıtlarını siler.
// Koruma: veritabanında .test ile bitmeyen tek bir e-posta varsa (production olabilir) hiçbir şey yazmaz.
import { PrismaClient } from '@prisma/client'
import { examMarker } from '../src/features/calendar/server/supervision'

const db = new PrismaClient()
const commit = process.argv.includes('--commit')

type Dept = 'GMIM' | 'DUIM'
const names: Record<Dept, string[]> = {
  GMIM: ['Ayşe YILDIRIM', 'Mehmet KAPLAN', 'Zeynep ARSLAN', 'Can ÖZTÜRK', 'Elif ŞAHİN', 'Burak DEMİR', 'Selin KORKMAZ', 'Emre AYDIN'],
  DUIM: ['Deniz ÇELİK', 'Ece KAYA', 'Kerem POLAT', 'İrem KOÇ', 'Oğuz ERDEM', 'Nil AKSOY'],
}
const categories = [
  { id: 'demo-cat-gozetmen', name: 'Gözetmenlik (1 sınav)', points: 4 },
  { id: 'demo-cat-gozetmen-mesai', name: 'Gözetmenlik (mesai dışı)', points: 5 },
  { id: 'demo-cat-program', name: 'Ders Programı İşleri (2-3 saat)', points: 2 },
  { id: 'demo-cat-mudek', name: 'MÜDEK', points: 4 },
  { id: 'demo-cat-toplanti', name: 'Bölüm Toplantısı', points: 2 },
]
const taskTemplates = [
  { cat: 'demo-cat-program', text: 'Bahar dönemi ders programı taslağı' },
  { cat: 'demo-cat-mudek', text: 'MÜDEK öz değerlendirme raporu tablo girişi' },
  { cat: 'demo-cat-toplanti', text: 'Bölüm kurulu toplantı tutanağı' },
  { cat: 'demo-cat-gozetmen', text: 'Ara sınav gözetmenliği' },
  { cat: 'demo-cat-program', text: 'Laboratuvar dersi saat çizelgesi düzenleme' },
]
const statuses = ['approved', 'approved', 'approved', 'pending', 'rejected', 'assigned'] as const
const day = (iso: string) => new Date(`${iso}T09:00:00.000Z`)

async function main() {
  const foreign = await db.researchAssistant.count({ where: { NOT: { email: { endsWith: '.test' } } } })
  if (foreign > 0) throw new Error(`Durdu: .test olmayan ${foreign} e-posta var; burası staging olmayabilir.`)

  const e2e = await db.researchAssistant.findMany({ where: { id: { startsWith: 'e2e-' } }, select: { id: true, department: true, role: true } })
  const people: { id: string; name: string; department: Dept; order: number }[] = []
  for (const dept of ['GMIM', 'DUIM'] as Dept[]) {
    names[dept].forEach((name, i) => people.push({ id: `demo-${dept.toLowerCase()}-${i + 1}`, name, department: dept, order: i + 10 }))
  }
  // Görev alacak herkes: demo kişiler + e2e user/admin (giriş yapılan hesaplar da dolu görünsün).
  const workers = [...people.map((p) => ({ id: p.id, department: p.department })), ...e2e.filter((a) => a.role === 'user' || a.role === 'admin').map((a) => ({ id: a.id, department: a.department as Dept }))]

  const tasks: { id: string; assistantId: string; number: number; description: string; date: Date; points: number; status: string; source: string; categoryId: string; notes?: string; hoursWorked?: string }[] = []
  const months = ['2026-09', '2026-10', '2026-11']
  workers.forEach((w, wi) => {
    for (let k = 0; k < 6; k++) {
      const t = taskTemplates[(wi + k) % taskTemplates.length]
      const cat = categories.find((c) => c.id === t.cat)!
      const status = statuses[(wi + k) % statuses.length]
      tasks.push({ id: `demo-task-${w.id}-${k}`, assistantId: w.id, number: 1000 + k, description: t.text, date: day(`${months[k % 3]}-${String(3 + ((wi * 5 + k * 7) % 25)).padStart(2, '0')}`), points: cat.points, status, source: status === 'assigned' ? 'temsilci_assigned' : 'external', categoryId: cat.id })
    }
  })

  const exams = [
    { id: 'demo-exam-1', department: 'GMIM', courseCode: 'GMI 211', courseName: 'Termodinamik I', instructor: 'Prof. Dr. Örnek HOCA', date: '2026-12-08', day: 'Salı', timeSlot: '10:00-12:00', classroom: 'D-201', required: 3 },
    { id: 'demo-exam-2', department: 'GMIM', courseCode: 'GMI 305', courseName: 'Gemi Dizel Motorları', instructor: 'Doç. Dr. Deneme HOCA', date: '2026-12-10', day: 'Perşembe', timeSlot: '18:00-20:00', classroom: 'D-105', required: 2 },
    { id: 'demo-exam-3', department: 'GMIM', courseCode: 'MAT 103', courseName: 'Matematik I', instructor: 'Dr. Öğr. Üyesi Test HOCA', date: '2026-12-12', day: 'Cumartesi', timeSlot: '10:00-12:00', classroom: 'Amfi 1', required: 4 },
    { id: 'demo-exam-4', department: 'DUIM', courseCode: 'DUI 201', courseName: 'Seyir I', instructor: 'Prof. Dr. Örnek HOCA', date: '2026-12-09', day: 'Çarşamba', timeSlot: '13:00-15:00', classroom: 'S-12', required: 2 },
  ]
  // Gözetmenler: e2e user hesabı bazı sınavlarda var, bazılarında yok (görünürlük hatası görülsün).
  const assign: Record<string, { who: string; status: 'assigned' | 'approved' | 'rejected' }[]> = {
    'demo-exam-1': [{ who: 'e2e-user-gmim', status: 'assigned' }, { who: 'demo-gmim-1', status: 'approved' }, { who: 'demo-gmim-2', status: 'rejected' }],
    'demo-exam-2': [{ who: 'demo-gmim-3', status: 'approved' }, { who: 'demo-gmim-4', status: 'assigned' }],
    'demo-exam-3': [{ who: 'demo-gmim-5', status: 'approved' }, { who: 'demo-gmim-6', status: 'assigned' }, { who: 'e2e-admin-gmim', status: 'approved' }],
    'demo-exam-4': [{ who: 'e2e-user-duim', status: 'assigned' }, { who: 'demo-duim-1', status: 'approved' }],
  }
  const supervisors: { id: string; examId: string; assistantId: string }[] = []
  for (const exam of exams) {
    for (const [i, a] of assign[exam.id].entries()) {
      if (a.status !== 'rejected') supervisors.push({ id: `demo-sup-${exam.id}-${i}`, examId: exam.id, assistantId: a.who })
      const cat = exam.timeSlot.startsWith('18') || exam.day === 'Cumartesi' ? categories[1] : categories[0]
      tasks.push({ id: `demo-task-${exam.id}-${i}`, assistantId: a.who, number: 2000 + i, description: `${exam.courseCode} ${exam.courseName} sınav gözetmenliği`, date: day(exam.date), points: cat.points, status: a.status, source: 'auto_assigned', categoryId: cat.id, notes: examMarker(exam.id), hoursWorked: exam.timeSlot })
    }
  }

  // A supervision reported by the assistant, waiting on Onaylar: the record links its exam (gezinme yürüyüşü G15).
  // No supervisor row, so the exam's gap on the inbox stays as it is.
  tasks.push({ id: 'demo-task-demo-exam-2-bildirim', assistantId: 'demo-gmim-7', number: 2100, description: 'GMI 305 Gemi Dizel Motorları sınav gözetmenliği', date: day('2026-12-10'), points: categories[1].points, status: 'pending', source: 'external', categoryId: categories[1].id, notes: examMarker('demo-exam-2'), hoursWorked: '18:00-20:00' })

  const totals = new Map<string, number>()
  for (const t of tasks) if (t.status === 'approved') totals.set(t.assistantId, (totals.get(t.assistantId) ?? 0) + t.points)
  const author = (dept: Dept) => e2e.find((a) => a.role === 'admin' && a.department === dept)?.id
  const announcements = [
    { id: 'demo-ann-1', department: 'GMIM', title: 'Final haftası gözetmen müsaitliği', content: 'Final haftasında müsait olmadığınız günleri cuma gününe kadar yazınız.' },
    { id: 'demo-ann-2', department: 'GMIM', title: 'Bölüm kurulu toplantısı', content: 'Toplantı 4 Aralık saat 14:00, D-301.' },
    { id: 'demo-ann-3', department: 'DUIM', title: 'Seyir laboratuvarı programı', content: 'Yeni dönem laboratuvar programı taslağı ektedir.' },
  ]

  // Demo sınava, kişiye ya da bareme bağlı her kayıt da gider (elle yapılan staging denemeleri dahil).
  const tiedTasks = { OR: [{ id: { startsWith: 'demo-' } }, { assistantId: { startsWith: 'demo-' } }, { categoryId: { startsWith: 'demo-' } }] }
  // Silinen görevleri demo dışı birine aitse onun toplamı da değişir: demo dışı herkesin toplamı yeniden hesaplanır
  // (onaylı görevlerin toplamı, Excel senkronuyla aynı kural).
  const others = await db.researchAssistant.findMany({ where: { NOT: { id: { startsWith: 'demo-' } } }, select: { id: true } })
  const touched = await db.task.findMany({ where: { AND: [tiedTasks, { NOT: { assistantId: { startsWith: 'demo-' } } }, { NOT: { id: { startsWith: 'demo-' } } }] }, select: { assistantId: true, status: true } })

  // Bildirimler demo kişilere arayüzden yapılan işlerle (onay, ret, atama) birikir; kişiyle birlikte silinir.
  const demoNotifications = await db.notification.count({ where: { assistantId: { startsWith: 'demo-' } } })

  console.log(`Plan: ${people.length} demo kişi, ${categories.length} kategori, ${tasks.length} görev, ${exams.length} sınav, ${supervisors.length} gözetmen, ${announcements.length} duyuru`)
  console.log(`Demo dışı: ${touched.length} elle eklenmiş görev silinecek (${new Set(touched.map((t) => t.assistantId)).size} kişi, ${touched.filter((t) => t.status === 'approved').length} onaylı); ${others.length} kişinin toplamı yeniden hesaplanacak`)
  console.log(`Demo kişilerin ${demoNotifications} bildirimi silinecek`)
  if (!commit) return console.log('Dry-run: hiçbir şey yazılmadı. Yazmak için --commit')

  await db.$transaction(async (tx) => {
    await tx.announcement.deleteMany({ where: { id: { startsWith: 'demo-' } } })
    await tx.examSupervisor.deleteMany({ where: { OR: [{ id: { startsWith: 'demo-' } }, { examId: { startsWith: 'demo-' } }, { assistantId: { startsWith: 'demo-' } }] } })
    await tx.task.deleteMany({ where: tiedTasks })
    await tx.exam.deleteMany({ where: { id: { startsWith: 'demo-' } } })
    await tx.notification.deleteMany({ where: { assistantId: { startsWith: 'demo-' } } })
    await tx.researchAssistant.deleteMany({ where: { id: { startsWith: 'demo-' } } })
    await tx.pointCategory.deleteMany({ where: { id: { startsWith: 'demo-' } } })
    await tx.pointCategory.createMany({ data: categories.map((c) => ({ ...c, description: 'Demo barem' })) })
    await tx.researchAssistant.createMany({ data: people.map((p) => ({ ...p, email: `${p.id}@itudf.test`, role: 'user', totalPoints: totals.get(p.id) ?? 0 })) })
    await tx.exam.createMany({ data: exams.map(({ required, date, ...e }) => ({ ...e, date: day(date), requiredSupervisors: required })) })
    await tx.examSupervisor.createMany({ data: supervisors })
    await tx.task.createMany({ data: tasks })
    for (const a of others) {
      const own = await tx.task.aggregate({ where: { assistantId: a.id, status: 'approved' }, _sum: { points: true } })
      await tx.researchAssistant.update({ where: { id: a.id }, data: { totalPoints: own._sum.points ?? 0 } })
    }
    await tx.announcement.createMany({ data: announcements.flatMap((ann) => { const authorId = author(ann.department as Dept); return authorId ? [{ ...ann, authorId }] : [] }) })
  }, { maxWait: 20_000, timeout: 120_000 })
  console.log('Yazıldı.')
}

main().finally(() => db.$disconnect())
