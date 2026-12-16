import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { formatPanelUserDate, formatPanelUserRole, panelUsersHref, panelUsersPageRole, type PanelUsersPage } from '@/features/panel/users'

interface PanelUsersViewProps {
  page: PanelUsersPage
}

const pageLink = 'inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-3 text-sm font-semibold text-[#0033A0] hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0]'

export default function PanelUsersView({ page }: PanelUsersViewProps) {
  const role = panelUsersPageRole(page)
  if (!page.data.length) {
    return (
      <p className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-sm text-[#64748B]">
        {role ? 'No users match this role.' : 'No users have been created yet.'}
      </p>
    )
  }

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white">
      <div
        role="region"
        aria-label="Users table"
        tabIndex={0}
        className="overflow-x-auto rounded-t-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0]"
      >
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="border-b border-[#E2E8F0] bg-slate-50 text-[#64748B]">
            <tr>
              <th scope="col" className="px-5 py-3.5 font-semibold">Name</th>
              <th scope="col" className="px-5 py-3.5 font-semibold">Email</th>
              <th scope="col" className="px-5 py-3.5 font-semibold">Role</th>
              <th scope="col" className="px-5 py-3.5 font-semibold">Created at (PHT)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {page.data.map((user) => {
              const created = formatPanelUserDate(user.created_at)
              return (
                <tr key={user.id}>
                  <th scope="row" className="whitespace-nowrap px-5 py-3.5 font-semibold text-[#333333]">
                    {user.name}
                  </th>
                  <td className="px-5 py-3.5 text-[#333333]">{user.email}</td>
                  <td className="whitespace-nowrap px-5 py-3.5">
                    <span className="inline-flex items-center rounded-md border border-[#E2E8F0] bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-[#333333]">
                      {formatPanelUserRole(user.role)}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-[#64748B]">
                    {created.dateTime ? <time dateTime={created.dateTime}>{created.label}</time> : created.label}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] px-5 py-4">
        <p className="text-sm text-[#64748B]">Showing {page.from}–{page.to} of {page.total} users</p>
        {page.last_page > 1 && (
          <nav aria-label="Users pagination" className="flex flex-wrap items-center gap-2">
            {page.current_page > 1 && (
              <Link href={panelUsersHref(page.current_page - 1, role)} prefetch={false} rel="prev" className={pageLink}>
                <ChevronLeft aria-hidden="true" className="size-4" /> Previous
              </Link>
            )}
            <span className="px-1 text-sm font-medium tabular-nums text-[#64748B]">
              Page {page.current_page} of {page.last_page}
            </span>
            {page.current_page < page.last_page && (
              <Link href={panelUsersHref(page.current_page + 1, role)} prefetch={false} rel="next" className={pageLink}>
                Next <ChevronRight aria-hidden="true" className="size-4" />
              </Link>
            )}
          </nav>
        )}
      </div>
    </div>
  )
}
