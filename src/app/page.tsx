import type { Metadata } from 'next'
import { Suspense } from 'react'
import { getFeaturedProducts, getHomepageSlides } from '@/features/storefront/api'
import FeaturedCarousel from '@/features/storefront/components/FeaturedCarousel'
import FeaturedProductGroups from '@/features/storefront/components/FeaturedProductGroups'
import StorefrontHome from '@/features/storefront/pages/StorefrontHome'
import StorefrontPageHeader from '@/app/(storefront)/_components/StorefrontPageHeader'

export const metadata: Metadata = {
  title: 'DES Strong Motors | Appliances & Mobility',
  description: 'Browse home appliances, motorcycles, and Bajaj models.',
}

async function HomepageSlides() {
  const slides = await getHomepageSlides().catch(() => null)
  return slides ? <FeaturedCarousel slides={slides} /> : null
}

async function HomepageFeaturedProducts() {
  const sections = await getFeaturedProducts().catch(() => [])
  return <FeaturedProductGroups sections={sections} />
}

export default function Home() {
  return (
    <>
      <StorefrontPageHeader />
      <StorefrontHome
        featured={
          <Suspense fallback={null}>
            <HomepageSlides />
          </Suspense>
        }
        featuredProducts={
          <Suspense fallback={null}>
            <HomepageFeaturedProducts />
          </Suspense>
        }
      />
    </>
  )
}
