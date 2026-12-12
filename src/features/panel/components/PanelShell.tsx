import type { ReactNode } from 'react'
import PanelRoleLabel from '@/features/panel/components/PanelRoleLabel'
import PanelSidebar from '@/features/panel/components/PanelSidebar'
import PanelSignOut from '@/features/panel/components/PanelSignOut'
import type { PanelSection } from '@/features/panel/navigation'

interface PanelShellProps {
  name: string
  sections: readonly PanelSection[]
  children: ReactNode
}

export default function PanelShell({ name, sections, children }: PanelShellProps) {
  return (
    <div className="grid min-h-dvh grid-cols-[auto_minmax(0,1fr)] grid-rows-[4rem_1fr] md:grid-cols-[16rem_minmax(0,1fr)]">
      <a href="#panel-main" className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:rounded focus:bg-white focus:p-3">Skip to content</a>
      <PanelSidebar sections={sections} />
      <header className="col-start-2 row-start-1 flex min-w-0 items-center justify-end border-b border-slate-200 bg-white pr-3 pl-2 sm:px-6">
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          <div className="flex min-w-0 flex-wrap items-center justify-end gap-x-2 gap-y-0.5 sm:gap-x-3">
            <p className="min-w-0 max-w-52 truncate text-sm font-semibold" title={name}>{name}</p>
            <p className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
              <PanelRoleLabel />
            </p>
          </div>
          <span aria-hidden="true" className="h-5 w-px shrink-0 bg-slate-200" />
          <PanelSignOut />
        </div>
      </header>
      <main id="panel-main" tabIndex={-1} className="col-span-2 row-start-2 min-w-0 p-6 outline-none md:col-span-1 md:col-start-2 md:p-8 xl:p-10">
        {children}
      </main>
    </div>
  )
}
