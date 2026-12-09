import type { Metadata } from 'next'
import { Suspense } from 'react'
import StorefrontPageHeader from '@/app/(storefront)/_components/StorefrontPageHeader'
import { getProductsByCategory } from '@/features/storefront/api'
import ApplianceProductGrid from '@/features/storefront/components/ApplianceProductGrid'
import StorefrontFooter from '@/features/storefront/components/StorefrontFooter';

export const metadata: Metadata = {
  title: 'Appliances | DES Strong Motors',
}

async function AirConditioningProducts() {
  const cards = await getProductsByCategory('air-conditioning').catch(() => null)

  if (cards === null) {
    return <p className="mt-4 text-sm text-slate-600">Air Conditioning products are temporarily unavailable.</p>
  }

  return <ApplianceProductGrid cards={cards} />
}

export default function AppliancesPage() {
  return (
    <>
      <StorefrontPageHeader />
      <main id="main-content" className="flex-1 bg-[#eef5fb] text-[#10254c]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-8 sm:py-14">
          <h1 className="text-4xl font-bold tracking-tight">Appliances</h1>
          <section id="air-conditioning" aria-labelledby="air-conditioning-title" className="mt-8 scroll-mt-24">
            <h2 id="air-conditioning-title" className="text-2xl font-bold tracking-tight">Air Conditioning</h2>
            <Suspense fallback={<p role="status" className="mt-4 text-sm text-slate-600">Loading Air Conditioning products…</p>}>
              <AirConditioningProducts />
            </Suspense>
          </section>
        </div>
      </main>
      <StorefrontFooter />
    </>
  )
}
