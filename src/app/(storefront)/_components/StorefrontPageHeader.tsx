import { Suspense } from 'react'
import { cacheLife } from 'next/cache'
import { connection } from 'next/server'
import StorefrontHeader from '@/features/storefront/components/StorefrontHeader'
import StorefrontNav from '@/features/storefront/components/StorefrontNav'
import { getCategoryTree } from '@/features/storefront/api'
import type { CategoryTreeNode } from '@/features/storefront/types'

async function getCachedCategoryTree() {
  'use cache'
  cacheLife({ stale: 30, revalidate: 60, expire: 300 })
  return getCategoryTree()
}

async function StorefrontNavLoader() {
  await connection()
  let categories: CategoryTreeNode[]

  try {
    categories = await getCachedCategoryTree()
  } catch {
    return (
      <p
        role="status"
        className="grid min-h-[46px] place-items-center bg-[var(--header-red)] text-sm text-white"
      >
        Categories are temporarily unavailable
      </p>
    )
  }

  return <StorefrontNav categories={categories} />
}

export default function StorefrontPageHeader() {
  return (
    <StorefrontHeader
      categoryNav={
        <Suspense
          fallback={
            <p
              role="status"
              className="grid min-h-[46px] place-items-center bg-[var(--header-red)] text-sm text-white"
            >
              Loading categories…
            </p>
          }
        >
          <StorefrontNavLoader />
        </Suspense>
      }
    />
  )
}
