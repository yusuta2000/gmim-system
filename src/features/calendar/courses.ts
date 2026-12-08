import { normalizeTr } from '@/features/calendar/barem'

export type Course = {
  code: string
  name: string
  type: 'Z'
}

export const GMIM_COURSES: readonly Course[] = [
  { code: 'MAT 103', name: 'Matematik I', type: 'Z' },
  { code: 'FIZ 101', name: 'Fizik I', type: 'Z' },
  { code: 'FIZ 101EL', name: 'Physics I Laboratory', type: 'Z' },
  { code: 'DFH 113', name: 'Denizde Güvenlik I', type: 'Z' },
  { code: 'KIM 101E', name: 'General Chemistry I', type: 'Z' },
  { code: 'KIM 101EL', name: 'General Chemistry I Lab', type: 'Z' },
  { code: 'GMI 118', name: 'Gemi Mak. İşl.Müh.Gir.veEtik', type: 'Z' },
  { code: 'GMI 114', name: 'Malz.Bilgisi ve Üretim Yöntem.', type: 'Z' },
  { code: 'TUR 121', name: 'Türk Dili I', type: 'Z' },
  { code: 'ATA 121', name: 'Atatürk İlk & İnkılap Trh I', type: 'Z' },
  { code: 'MAT 104', name: 'Matematik II', type: 'Z' },
  { code: 'FIZ 102E', name: 'Physics II', type: 'Z' },
  { code: 'FIZ 102EL', name: 'Physics II Laboratory', type: 'Z' },
  { code: 'GMI 132E', name: 'Numerical Analy. of Eng.Syst.', type: 'Z' },
  { code: 'DFH 112', name: 'Denizde Güvenlik II', type: 'Z' },
  { code: 'GMI 115', name: 'Bilgisayar Dest. Teknik Resim', type: 'Z' },
  { code: 'ATA 122', name: 'Atatürk İlk & İnkılap Trh II', type: 'Z' },
  { code: 'TUR 122', name: 'Türk Dili II', type: 'Z' },
  { code: 'GMI 171E', name: 'Maritime English I', type: 'Z' },
  { code: 'DAN 102', name: 'Girişimcilik & Kariyer Danış.', type: 'Z' },
  { code: 'MAT 210', name: 'Mühendislik Matematiği', type: 'Z' },
  { code: 'MEK 205E', name: 'Engineering Mechanics', type: 'Z' },
  { code: 'DFH 201', name: 'Temel Yüzme Becerisi', type: 'Z' },
  { code: 'BIL 113E', name: 'Intr.to Sci& Eng.Comp.(MATLAB)', type: 'Z' },
  { code: 'GMI 206', name: 'Atölye', type: 'Z' },
  { code: 'GMI 320', name: 'Gemi İnşaatı ve Stabilite', type: 'Z' },
  { code: 'GMI 254', name: 'Gemi Yardımcı Makineleri I', type: 'Z' },
  { code: 'DFH 202', name: 'Gemilerde Acil Durum. Müdahale', type: 'Z' },
  { code: 'GMI 213', name: 'Termodinamik', type: 'Z' },
  { code: 'GMI 214', name: 'Hidrolik ve Pnömatik', type: 'Z' },
  { code: 'GMI 225', name: 'Gemi Dizel Makineleri I', type: 'Z' },
  { code: 'MAT 271E', name: 'Probability and Statistics', type: 'Z' },
  { code: 'GMI 228', name: 'Temel Elektronik', type: 'Z' },
  { code: 'GMI 261E', name: 'Fluid Mechanics', type: 'Z' },
  { code: 'GMI 256', name: 'Elektroteknik', type: 'Z' },
  { code: 'GMI 341E', name: 'Automatic Control Systems', type: 'Z' },
  { code: 'GMI 301', name: 'Deniz Hukuku', type: 'Z' },
  { code: 'GMI 313', name: 'Gemi Buhar Kazanları & Operas.', type: 'Z' },
  { code: 'GMI 333', name: 'Gemi Dizel Makineleri II', type: 'Z' },
  { code: 'GMI 324', name: 'Gemi Mak. Operasyon&Bakımı', type: 'Z' },
  { code: 'GMI 342E', name: 'Maritime Rules & Regulations', type: 'Z' },
  { code: 'GMI 352', name: 'Isı Geçişi', type: 'Z' },
  { code: 'GMI 384E', name: 'Engine Room Simulator (ERS) I', type: 'Z' },
  { code: 'GMI 393E', name: 'Long Term Sea Training (6 ay)', type: 'Z' },
  { code: 'GMI 454', name: 'Gemi Yardımcı Makineleri II', type: 'Z' },
  { code: 'GMI 457', name: 'Gemi Elektrotekniği', type: 'Z' },
  { code: 'GMI 473', name: 'Gemi Dizel Makineleri III', type: 'Z' },
  { code: 'GMI 4901', name: 'Gemi Mak. İşl. Müh. Tasarımı I', type: 'Z' },
  { code: 'GMI 270E', name: 'Maritime English II', type: 'Z' },
  { code: 'GMI 4902', name: 'Gemi Mak. İşl. Müh.Tasarımı II', type: 'Z' },
  { code: 'GMI 484E', name: 'Engine Room Simulator (ERS) II', type: 'Z' },
  { code: 'EKO 201E', name: 'Economics', type: 'Z' },
  { code: 'GMI 462', name: 'Buhar & Gaz Türbinleri Operas.', type: 'Z' },
]

export function matchesCourseText(text: string, query: string): boolean {
  const normalizedQuery = normalizeTr(query).trim()
  if (!normalizedQuery) return true
  return normalizeTr(text).includes(normalizedQuery)
}

export function searchCourses(query: string): readonly Course[] {
  const normalizedQuery = normalizeTr(query).trim()
  if (!normalizedQuery) return GMIM_COURSES
  return GMIM_COURSES.filter((course) => matchesCourseText(`${course.code} ${course.name}`, normalizedQuery))
}

export function findCourseByCode(code: string): Course | undefined {
  return GMIM_COURSES.find((course) => course.code === code)
}
