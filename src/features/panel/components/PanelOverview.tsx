import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import PanelRoleLabel from '@/features/panel/components/PanelRoleLabel'
import PanelSectionIcon from '@/features/panel/components/PanelSectionIcon'
import type { PanelSection } from '@/features/panel/navigation'

interface PanelOverviewProps {
  name: string
  sections: readonly PanelSection[]
}

export default function PanelOverview({ name, sections }: PanelOverviewProps) {
  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-8">
        <h1 className="wrap-break-word text-3xl font-bold tracking-tight text-[#333333] sm:text-4xl">Welcome back, {name}</h1>
        <p className="mt-2 text-sm font-normal text-[#64748B] sm:text-base">Workspace access for <PanelRoleLabel /></p>
      </header>
      <section aria-labelledby="workspace-sections">
        <h2 id="workspace-sections" className="mb-4 text-xl font-bold text-[#333333]">Your workspace</h2>
        {sections.length === 0 ? <p className="text-sm">No sections are available for your account.</p> : (
          <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {sections.map((section) => (
              <li key={section.id}>
                <Link href={`/panel/${section.path}`} prefetch={false}
                  className="group flex h-full flex-col items-start rounded-xl border border-slate-200 bg-white p-6 outline-offset-4 transition-[border-color,box-shadow] hover:border-[#0033A0]/40 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-[#0033A0]">
                  <div className="mb-4 flex w-full items-center justify-between gap-3">
                    <span className="grid size-10 place-items-center rounded-lg bg-[#0033A0]/10 text-[#0033A0]">
                      <PanelSectionIcon section={section.id} />
                    </span>
                    <ArrowRight aria-hidden="true" className="size-4 text-slate-500 transition-[color,translate] group-hover:translate-x-0.5 group-hover:text-[#0033A0] group-focus-visible:text-[#0033A0]" />
                  </div>
                  <h3 className="text-base font-bold text-[#333333]">{section.label}</h3>
                  <p className="mt-1 text-sm leading-relaxed font-normal text-[#64748B]">{section.description}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
