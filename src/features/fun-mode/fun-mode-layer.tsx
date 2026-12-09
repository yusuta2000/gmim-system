'use client'

import { useEffect } from 'react'
import { useFunChoice } from '@/features/fun-mode/fun-mode'

// Mounted once in the portal shell. Renders nothing: it loads the engine when the mode is on and stops it when off.
export function FunModeLayer() {
  const choice = useFunChoice()
  useEffect(() => {
    if (choice === 'off') return
    let stopped = false
    let engine: typeof import('@/lib/fun-engine') | null = null
    void import('@/lib/fun-engine').then((loaded) => {
      if (stopped) return
      engine = loaded
      loaded.startScene()
      loaded.setSound(choice === 'on')
    })
    return () => {
      stopped = true
      engine?.stopScene()
      engine?.setSound(false)
    }
  }, [choice])
  return null
}
