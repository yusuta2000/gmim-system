import { Suspense, type ReactNode } from 'react'
import { PointsScreen } from '@/features/points/components/points-screen'

// The Görevlendirme sırası's pages share this layout (E3.5 bilet 13, as Personel's): the order stays mounted while the
// person selected in the address (/points/<id>) changes.
export default function PointsLayout({ children }: { children: ReactNode }) {
  return <Suspense><PointsScreen>{children}</PointsScreen></Suspense>
}
