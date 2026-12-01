'use client'

import { useRouter } from 'next/navigation'

export function useLogout() {
  const router = useRouter()
  return async () => {
    await fetch('/api/logout', { method: 'POST' })
    try {
      localStorage.removeItem('gmim_current_user')
    } catch {
      // Storage blocked: nothing was saved there either.
    }
    router.replace('/')
    router.refresh()
  }
}
