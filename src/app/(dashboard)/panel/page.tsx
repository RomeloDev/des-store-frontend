import { connection } from 'next/server'
import { Suspense } from 'react'
import PanelOverview from '@/features/panel/components/PanelOverview'
import { visiblePanelSections } from '@/features/panel/navigation'
import { readPanelSession } from '@/features/panel/server'

async function PanelOverviewLoader() {
  await connection()
  const session = await readPanelSession()
  if (session.status !== 'authenticated') return null

  return <PanelOverview name={session.user.name} sections={visiblePanelSections(session.user.permissions)} />
}

export default function PanelPage() {
  return (
    <Suspense fallback={<p role="status">Loading overview…</p>}>
      <PanelOverviewLoader />
    </Suspense>
  )
}
