'use client'

import { useState } from 'react'
import { LogOut } from 'lucide-react'
import { submitPanelAuth } from '@/features/panel/auth-client'

export default function PanelSignOut() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function signOut() {
    setError('')
    setBusy(true)
    try {
      await submitPanelAuth('logout')
      window.location.replace('/login')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not sign out. Try again.')
      setBusy(false)
    }
  }

  return (
    <div className="relative shrink-0">
      <button type="button" onClick={signOut} disabled={busy} aria-label="Sign out"
        className="inline-flex min-h-10 items-center gap-2 rounded-lg px-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0] disabled:opacity-60">
        <LogOut aria-hidden="true" className="size-4" />
        <span className="hidden sm:inline">{busy ? 'Signing out…' : 'Sign out'}</span>
      </button>
      {error && <p role="alert" className="absolute right-0 top-full z-10 mt-2 w-52 rounded-lg bg-white p-3 text-sm text-red-800 shadow-lg">{error}</p>}
    </div>
  )
}
