import Link from 'next/link'
import { notFound } from 'next/navigation'
import { connection } from 'next/server'
import { ArrowLeft } from 'lucide-react'
import { Suspense } from 'react'
import PanelSectionIcon from '@/features/panel/components/PanelSectionIcon'
import { panelSections } from '@/features/panel/navigation'
import { readPanelSession } from '@/features/panel/server'

interface PanelSectionPageProps {
  params: Promise<{ section: string[] }>
}

async function PanelSectionLoader({ params }: PanelSectionPageProps) {
  await connection()
  const path = (await params).section.join('/')
  const section = panelSections.find((item) => item.path === path)
  if (!section) notFound()

  const session = await readPanelSession()
  if (session.status !== 'authenticated') return null
  if (!session.user.permissions.includes(section.permission)) {
    return (
      <section className="max-w-xl rounded-2xl border border-black/10 bg-white p-6">
        <h1 className="text-2xl font-bold">Access denied</h1>
        <p className="mt-2 text-sm">Your account does not have permission to open this section.</p>
        <Link href="/panel" prefetch={false} className="mt-4 inline-block font-bold text-[var(--panel-blue)] hover:underline">Back to overview</Link>
      </section>
    )
  }

  return (
    <div className="mx-auto max-w-6xl">
      <Link href="/panel" prefetch={false} className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-[var(--panel-blue)] hover:underline">
        <ArrowLeft aria-hidden="true" className="size-4" /> Back to overview
      </Link>
      <section className="rounded-2xl border border-black/10 bg-white p-6 sm:p-8">
        <span className="mb-4 grid size-11 place-items-center rounded-xl bg-[#edf2ff] text-[var(--panel-blue)]">
          <PanelSectionIcon section={section.id} />
        </span>
        <h1 className="text-3xl font-bold">{section.label}</h1>
        <p className="mt-2 text-sm text-[#555]">This section is not available yet.</p>
      </section>
    </div>
  )
}

export default function PanelSectionPage({ params }: PanelSectionPageProps) {
  return (
    <Suspense fallback={<p role="status">Loading section…</p>}>
      <PanelSectionLoader params={params} />
    </Suspense>
  )
}
