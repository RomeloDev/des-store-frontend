import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { Suspense } from 'react'
import PanelUserRoleFilter from '@/features/panel/components/PanelUserRoleFilter'
import PanelUsersView from '@/features/panel/components/PanelUsersView'
import { readPanelSession, readPanelUsers } from '@/features/panel/server'
import { panelUsersHref, parseUserPage, parseUserRole } from '@/features/panel/users'

export const metadata: Metadata = { title: 'Users | DES Strong Motors' }

interface PanelUsersPageProps {
  searchParams: Promise<{ page?: string | string[]; role?: string | string[] }>
}

async function UsersLoader({ searchParams }: PanelUsersPageProps) {
  await connection()
  const session = await readPanelSession()
  if (session.status !== 'authenticated') return null

  const query = await searchParams
  const page = parseUserPage(query.page)
  const role = parseUserRole(query.role)
  const result = session.user.permissions.includes('users.manage')
    ? await readPanelUsers(page, role)
    : { status: 'forbidden' as const }

  if (result.status === 'guest') redirect('/login')
  if (result.status === 'forbidden') {
    return <p role="alert" className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-sm">Access denied. Your account does not have permission to manage users.</p>
  }
  if (result.status !== 'ok') {
    return (
      <>
        <PanelUserRoleFilter role={role} />
        <form action="/panel/admin/users" className="rounded-xl border border-[#E2E8F0] bg-white p-6">
          <p role="alert" className="text-sm">Could not load users. Try again shortly.</p>
          {page > 1 && <input type="hidden" name="page" value={page} />}
          {role && <input type="hidden" name="role" value={role} />}
          <button className="mt-3 rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm font-semibold text-[#0033A0] hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0]">Try again</button>
        </form>
      </>
    )
  }
  if (page > result.data.last_page) redirect(panelUsersHref(result.data.last_page, role))

  return (
    <>
      <PanelUserRoleFilter role={role} />
      <PanelUsersView page={result.data} />
    </>
  )
}

export default function UsersPage({ searchParams }: PanelUsersPageProps) {
  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-[#333333]">Users</h1>
        <p className="mt-2 text-sm text-[#64748B]">Manage team accounts and assign roles.</p>
      </header>
      <Suspense fallback={<p role="status" className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-sm text-[#64748B]">Loading users…</p>}>
        <UsersLoader searchParams={searchParams} />
      </Suspense>
    </div>
  )
}
