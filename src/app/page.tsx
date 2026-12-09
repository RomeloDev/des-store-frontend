import type { Metadata } from 'next'
import StorefrontHome from '@/features/storefront/pages/StorefrontHome'
import StorefrontPageHeader from '@/app/(storefront)/_components/StorefrontPageHeader'

export const metadata: Metadata = {
  title: 'DES Strong Motors | Appliances & Mobility',
  description: 'Browse home appliances, motorcycles, and Bajaj models.',
}

export default function Home() {
  return (
    <>
      <StorefrontPageHeader />
      <StorefrontHome />
    </>
  )
}
