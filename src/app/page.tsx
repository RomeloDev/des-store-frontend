import type { Metadata } from 'next'
import { Suspense } from 'react'
import StorefrontHeader from '@/features/storefront/components/StorefrontHeader'
import StorefrontHome from '@/features/storefront/components/StorefrontHome'
import StorefrontNav from '@/features/storefront/components/StorefrontNav'
import { getCategory, getTopLevelCategories } from '@/features/storefront/api'
import type { CategoryLink } from '@/features/storefront/types'

export const metadata: Metadata = {
  title: 'DES Strong Motors | Appliances & Mobility',
  description: 'Browse home appliances, motorcycles, and Bajaj models.',
}

const homepageSections = ['appliances', 'air-conditioning', 'laundry', 'tv-audio', 'motorcycles', 'bajaj']

function linkToSection(category: CategoryLink) {
  return {
    ...category,
    href: homepageSections.includes(category.slug) ? `#${category.slug}` : undefined,
  }
}

async function StorefrontNavLoader() {
  let categories: CategoryLink[]
  let children: CategoryLink[] = []

  try {
    categories = await getTopLevelCategories()
    const appliances = categories.find((category) => category.slug === 'appliances')
    if (appliances) children = (await getCategory(appliances.slug)).children
  } catch {
    return <p role="status" className="grid min-h-[46px] place-items-center bg-[var(--header-red)] text-sm text-white">Categories are temporarily unavailable</p>
  }

  const airConditioning = children.find((category) => category.slug === 'air-conditioning')
  const airConditioningDetail = airConditioning
    ? await getCategory(airConditioning.slug).catch(() => null)
    : null
  const applianceLinks = children.map((category) => ({
    ...linkToSection(category),
    children: category.slug === airConditioning?.slug
      ? airConditioningDetail?.children.map(linkToSection) ?? []
      : [],
  }))

  return <StorefrontNav categories={categories.map((category) => ({
    ...linkToSection(category),
    children: category.slug === 'appliances' ? applianceLinks : [],
  }))} />
}

export default function Home() {
  return (
    <>
      <StorefrontHeader categoryNav={
        <Suspense fallback={<p role="status" className="grid min-h-[46px] place-items-center bg-[var(--header-red)] text-sm text-white">Loading categories…</p>}>
          <StorefrontNavLoader />
        </Suspense>
      } />
      <StorefrontHome />
    </>
  )
}
