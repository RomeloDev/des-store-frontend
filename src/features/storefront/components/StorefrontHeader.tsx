import Image from 'next/image'
import Link from 'next/link'
import { ClipboardList, Search } from 'lucide-react'
import type { ReactNode } from 'react'

interface StorefrontHeaderProps {
  categoryNav: ReactNode
  actions?: ReactNode
}

const installmentUrl = 'https://desstrongmotors.com/application-form/'

export default function StorefrontHeader({ categoryNav, actions }: StorefrontHeaderProps) {
  return (
    <>
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Skip to content</a>
      <header className="bg-white [--header-red:#ff2511]">
        <div className="bg-[var(--header-red)] text-white">
          <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-4 py-2 sm:px-8 md:min-h-[115px] md:grid-cols-[auto_minmax(0,1fr)_auto] md:gap-x-5">
            <div className="col-span-2 flex items-center gap-3 md:col-span-1 md:gap-4">
              <Link href="/" aria-label="DES Strong Motors home" className="inline-flex w-fit max-w-full items-center">
                <Image src="/logo/DSM-Logo.jpg" alt="" width={250} height={60} className="h-auto w-36 max-w-full sm:w-40 lg:w-50" />
              </Link>
              <Image src="/logo/34%20yrs.png" alt="Celebrating 34 years" width={88} height={88} className="size-14 shrink-0 object-contain md:size-[90px] [filter:drop-shadow(0_0_12px_#fffffff0)]" />
            </div>
            <div role="search" aria-label="Product search" className="flex h-10 min-w-0 overflow-hidden rounded-md border border-white bg-[#f3f5f7] text-[#10254c] focus-within:ring-2 focus-within:ring-white">
                <label htmlFor="product-search" className="sr-only">Search for products</label>
                <input id="product-search" type="search" name="q" placeholder="Search for Products" className="min-w-0 flex-1 px-3 text-sm outline-none placeholder:text-slate-600" />
                <button type="button" disabled aria-label="Search products" className="grid w-10 shrink-0 cursor-not-allowed place-items-center bg-[#bd241e] text-white">
                  <Search aria-hidden="true" className="size-[18px]" />
                </button>
            </div>
            <div className="flex items-center justify-self-end gap-3 sm:gap-6">
              {/* <Link href="/inventory" className="py-2 text-xs font-semibold text-white underline-offset-4 hover:underline sm:text-sm">Inventory</Link> */}
              <a href={installmentUrl} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[#1429a6] px-3 py-2 text-xs font-semibold leading-tight text-white hover:bg-[#102178] sm:min-h-12 sm:gap-2 sm:px-5 sm:text-sm">
                <ClipboardList aria-hidden="true" className="size-4 shrink-0" />
                <span className="max-w-20 sm:max-w-none">Apply for installment</span>
              </a>
              {actions}
            </div>
          </div>
        </div>
      </header>
      <div className="sticky top-0 z-30 bg-white px-2.5 py-2 shadow-sm [--header-red:#ff2511] sm:py-2.5">
        {categoryNav}
      </div>
    </>
  )
}
