import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import PanelBrand from '@/features/panel/components/PanelBrand'
import PanelLoginForm from '@/features/panel/components/PanelLoginForm'
import { panelTheme } from '@/features/panel/theme'

export const metadata: Metadata = { title: 'Panel sign-in | DES Strong Motors' }

export default function LoginPage() {
  return (
    <div className={`${panelTheme} flex min-h-dvh flex-col`}>
      <header className="flex min-h-16 items-center justify-between gap-3 border-b border-[#E2E8F0] bg-white px-4 sm:px-6">
        <div data-surface="sidebar" className="group/brand">
          <PanelBrand />
        </div>
        <Link href="/" aria-label="Back to storefront" className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg px-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0]">
          <ArrowLeft aria-hidden="true" className="size-4" />
          <span className="hidden sm:inline">Back to storefront</span>
          <span className="hidden min-[360px]:inline sm:hidden">Storefront</span>
        </Link>
      </header>
      <main className="grid flex-1 place-items-center px-4 py-8 sm:py-12">
        <section aria-labelledby="sign-in-heading" className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
          <h1 id="sign-in-heading" className="text-3xl font-bold tracking-tight text-[#333333]">Panel sign-in</h1>
          <p className="mt-2 text-sm leading-relaxed text-[#64748B]">Use your DES Strong Motors team account.</p>
          <PanelLoginForm />
        </section>
      </main>
    </div>
  )
}
