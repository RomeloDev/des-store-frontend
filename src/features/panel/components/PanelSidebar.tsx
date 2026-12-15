'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, type MouseEvent } from 'react'
import { LayoutDashboard, Menu, X } from 'lucide-react'
import PanelBrand from '@/features/panel/components/PanelBrand'
import PanelSectionIcon from '@/features/panel/components/PanelSectionIcon'
import type { PanelSection } from '@/features/panel/navigation'

interface PanelSidebarProps {
  sections: readonly PanelSection[]
}

const groups = [
  { label: 'Operations', ids: ['orders', 'inventory', 'inquiries'] },
  { label: 'Storefront', ids: ['slides'] },
  { label: 'Administration', ids: ['users'] },
] as const satisfies readonly { label: string; ids: readonly PanelSection['id'][] }[]

function linkStyle(active: boolean) {
  return `relative flex min-h-10 items-center gap-3 rounded-lg px-3.5 py-2 text-sm outline-offset-2 transition-colors focus-visible:outline-2 focus-visible:outline-[#0033A0] ${active
    ? 'bg-[#0033A0]/10 font-semibold text-[#0033A0] before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-r before:bg-[#0033A0]'
    : 'font-medium text-[#333333] hover:bg-slate-100'}`
}

function closeLinkDrawer(event: MouseEvent<HTMLAnchorElement>) {
  event.currentTarget.closest('dialog')?.close()
}

export default function PanelSidebar({ sections }: PanelSidebarProps) {
  const pathname = usePathname()
  const drawer = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const desktop = window.matchMedia('(width >= 48rem)')
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) drawer.current?.close()
    }
    desktop.addEventListener('change', closeOnDesktop)
    return () => desktop.removeEventListener('change', closeOnDesktop)
  }, [])

  const visibleGroups = groups.map(({ label, ids }) => ({
    label,
    items: sections.filter((section) => ids.some((id) => id === section.id)),
  })).filter((group) => group.items.length > 0)

  function navigation() {
    return (
      <nav aria-label="Panel navigation" className="space-y-6 px-3 py-5">
        <Link href="/panel" prefetch={false} onClick={closeLinkDrawer} className={linkStyle(pathname === '/panel')} aria-current={pathname === '/panel' ? 'page' : undefined}>
          <LayoutDashboard aria-hidden="true" className="size-[18px] shrink-0" />
          Overview
        </Link>
        {visibleGroups.map(({ label, items }) => (
          <div key={label}>
            <h2 className="mb-1.5 px-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</h2>
            <ul className="space-y-0.5">
              {items.map((section) => {
                const href = `/panel/${section.path}`
                const current = pathname === href ? 'page' : pathname.startsWith(`${href}/`) ? 'location' : undefined
                return (
                  <li key={section.id}>
                    <Link href={href} prefetch={false} onClick={closeLinkDrawer} className={linkStyle(current !== undefined)} aria-current={current}>
                      <PanelSectionIcon section={section.id} className="size-[18px] shrink-0" />
                      {section.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>
    )
  }

  function brand() {
    return (
      <Link href="/panel" prefetch={false} onClick={closeLinkDrawer} aria-label="Panel overview" data-surface="sidebar"
        className="group/brand inline-flex min-w-0 rounded-sm outline-offset-4 focus-visible:outline-2 focus-visible:outline-[#0033A0]">
        <PanelBrand />
      </Link>
    )
  }

  return (
    <>
      <aside className="col-start-1 row-span-2 row-start-1 hidden w-64 border-r border-slate-200 bg-white md:block">
        <div className="sticky top-0 max-h-dvh overflow-y-auto">
          <div className="flex h-16 items-center border-b border-slate-200 px-5">{brand()}</div>
          {navigation()}
        </div>
      </aside>
      <div className="col-start-1 row-start-1 flex items-center border-b border-slate-200 bg-white pl-3 md:hidden">
        <button type="button" aria-label="Open panel navigation" aria-haspopup="dialog" aria-controls="panel-navigation-drawer"
          onClick={() => drawer.current?.showModal()}
          className="grid size-11 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-[#0033A0]">
          <Menu aria-hidden="true" className="size-5" />
        </button>
        <dialog ref={drawer} id="panel-navigation-drawer" aria-label="Panel navigation"
          onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close() }}
          className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[min(20rem,calc(100%_-_3rem))] max-w-none overflow-y-auto overscroll-contain border-r border-slate-200 bg-white p-0 text-[#333333] backdrop:bg-slate-900/30">
          <div className="min-h-full">
            <div className="flex h-16 items-center justify-between gap-2 border-b border-slate-200 px-4">
              {brand()}
              <button type="button" aria-label="Close panel navigation" onClick={() => drawer.current?.close()}
                className="grid size-9 shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-[#0033A0]">
                <X aria-hidden="true" className="size-5" />
              </button>
            </div>
            {navigation()}
          </div>
        </dialog>
      </div>
    </>
  )
}
