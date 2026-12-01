'use client'

import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { apiFetch } from '@/lib/api-client'

// One form for the toolbar dialog and the account page; `idPrefix` keeps the field ids apart.
export function PasswordForm({ idPrefix, onDone }: { idPrefix: string; onDone?: () => void }) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')

  const changePassword = useMutation({
    mutationFn: () => apiFetch('/api/change-password', { method: 'PUT', json: { currentPassword, newPassword } }),
    onSuccess: () => {
      toast.success('Şifre değiştirildi')
      setCurrentPassword('')
      setNewPassword('')
      onDone?.()
    },
    onError: (error) => toast.error(error.message),
  })

  return (
    <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); changePassword.mutate() }}>
      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-current-password`}>Mevcut şifre</Label>
        <Input id={`${idPrefix}-current-password`} type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-new-password`}>Yeni şifre</Label>
        <Input id={`${idPrefix}-new-password`} type="password" autoComplete="new-password" aria-describedby={`${idPrefix}-new-password-hint`} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} />
        <p id={`${idPrefix}-new-password-hint`} className="text-meta text-ink-muted">En az 4 karakter.</p>
      </div>
      <Button type="submit" disabled={changePassword.isPending || !currentPassword || newPassword.length < 4}>
        {changePassword.isPending ? 'Değiştiriliyor' : 'Şifreyi değiştir'}
      </Button>
    </form>
  )
}
