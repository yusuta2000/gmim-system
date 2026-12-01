import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PartsShowcase } from './showcase'

export const metadata: Metadata = { title: 'Parçalar', robots: { index: false } }

// The design system's parts on one page, for the screen check against the canvas (spec C4a). Never in production.
export default function PartsPage() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <PartsShowcase />
}
