'use client'

import { useState, type FormEvent } from 'react'
import { ArrowRight } from 'lucide-react'
import { submitPanelAuth } from '@/features/panel/auth-client'

const inputClass = 'mt-2 block min-h-11 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 text-base font-normal text-[#333333] transition-colors hover:border-slate-300 focus:border-[#0033A0] focus:outline-2 focus:outline-offset-2 focus:outline-[#0033A0] sm:text-sm'

export default function PanelLoginForm() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    setError('')
    setBusy(true)
    try {
      await submitPanelAuth('login', {
        email: String(fields.get('email')).trim(),
        password: String(fields.get('password')),
      })
      window.location.replace('/panel')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not sign in. Try again.')
      setBusy(false)
    }
  }

  return (
    <form method="post" onSubmit={signIn} className="mt-6 space-y-4" aria-busy={busy}>
      <label className="block text-sm font-medium">
        Email address
        <input name="email" type="email" autoComplete="username" required maxLength={255} className={inputClass} />
      </label>
      <label className="block text-sm font-medium">
        Password
        <input name="password" type="password" autoComplete="current-password" required className={inputClass} />
      </label>
      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-800">{error}</p>}
      <button disabled={busy} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--panel-orange)] px-4 py-2.5 text-sm font-bold text-[#21130a] transition-colors hover:bg-[#f25f00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0] disabled:opacity-60">
        {busy ? 'Signing in…' : 'Sign in'} <ArrowRight aria-hidden="true" className="size-4" />
      </button>
    </form>
  )
}
