import { vi } from 'vitest'

// next/font/google needs the Next compiler; Vitest only needs the shape.
vi.mock('next/font/google', () => {
  const font = () => ({ variable: '--font-test', className: '' })
  return { Geist: font, Geist_Mono: font, Inter: font, IBM_Plex_Mono: font }
})

export {}
