import type { Metadata } from 'next'
import { connection } from 'next/server'
import { redirect } from 'next/navigation'
import { Suspense, type ReactNode } from 'react'
import PanelShell from '@/features/panel/components/PanelShell'
import PanelRoleProvider from '@/features/panel/components/PanelRoleProvider'
import { visiblePanelSections } from '@/features/panel/navigation'
import { readPanelSession } from '@/features/panel/server'
import { panelTheme } from '@/features/panel/theme'

export const metadata: Metadata = { title: 'Team panel | DES Strong Motors' }

async function PanelAccess({ children }: { children: ReactNode }) {
  await connection()
  const session = await readPanelSession()

  if (session.status === 'guest') redirect('/login')
  if (session.status === 'authenticated') {
    return (
      <PanelRoleProvider role={session.user.role}>
        <PanelShell name={session.user.name} sections={visiblePanelSections(session.user.permissions)}>{children}</PanelShell>
      </PanelRoleProvider>
    )
  }

  const forbidden = session.status === 'forbidden'
  return (
    <main className="grid min-h-screen place-items-center px-4">
      <section className="w-full max-w-md rounded-2xl border border-black/10 bg-white p-6">
        <h1 className="text-xl font-bold">{forbidden ? 'Panel access denied' : 'Panel temporarily unavailable'}</h1>
        <p className="mt-2 text-sm">{forbidden ? 'Your account does not have panel access.' : 'We could not verify your session. Try again shortly.'}</p>
        <form action={forbidden ? '/login' : '/panel'} className="mt-4">
          <button className="rounded-lg bg-[var(--panel-orange)] px-4 py-2 text-sm font-bold text-[#21130a]">{forbidden ? 'Back to sign-in' : 'Try again'}</button>
        </form>
      </section>
    </main>
  )
}

export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <div className={panelTheme}>
      <Suspense fallback={<p role="status" className="min-h-screen px-6 py-8 font-semibold">Loading panel…</p>}>
        <PanelAccess>{children}</PanelAccess>
      </Suspense>
    </div>
  )
}
