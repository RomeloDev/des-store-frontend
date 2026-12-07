import type { Metadata } from 'next'
import StorefrontHome from '@/features/storefront/components/StorefrontHome'

export const metadata: Metadata = {
  title: 'DES Strong Motors | Appliances & Mobility',
  description: 'Browse home appliances, motorcycles, and Bajaj models.',
}

export default function Home() {
  return <StorefrontHome />
}
