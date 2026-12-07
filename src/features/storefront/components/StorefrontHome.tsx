import Image from 'next/image'
import Link from 'next/link'
import { AirVent, ArrowRight, ArrowUpRight, Bike, ClipboardList, Fan, Headphones, Mail, MapPin, Phone, Refrigerator, Search, ShieldCheck, Truck, Tv, WashingMachine } from 'lucide-react'
import FeaturedCarousel from './FeaturedCarousel'
import BrandMarquee from './BrandMarquee'

const collections = [
  { label: 'Appliances', id: 'appliances', Icon: Refrigerator },
  { label: 'Air conditioning', id: 'air-conditioning', Icon: AirVent },
  { label: 'Laundry', id: 'laundry', Icon: WashingMachine },
  { label: 'TV & audio', id: 'tv-audio', Icon: Tv },
  { label: 'Motorcycles', id: 'motorcycles', Icon: Bike },
  { label: 'Bajaj', id: 'bajaj', Icon: Truck },
]

const appliances = [
  { id: 'fans', name: '16″ Stand Fan', brand: 'Panasonic', price: '₱2,279', Icon: Fan },
  { id: 'air-conditioning', name: 'Split-Type Inverter Aircon', brand: 'Panasonic', price: '₱31,445', Icon: AirVent },
  { id: 'laundry', name: 'Top-Load Washer', brand: 'Samsung', price: '₱28,115', Icon: WashingMachine },
  { id: 'tv-audio', name: '55″ 4K Smart TV', brand: 'TCL', price: '₱24,990', Icon: Tv },
]

const companyLinks = [
  { label: 'About us', href: 'https://desstrongmotors.com/about-us/' },
  { label: 'Frequently asked questions', href: 'https://desstrongmotors.com/faq/' },
  { label: 'Contact us', href: 'https://desstrongmotors.com/contact-us/' },
  { label: 'Find a branch', href: 'https://desstrongmotors.com/locator/' },
]

const installmentUrl = 'https://desstrongmotors.com/application-form/'

export default function StorefrontHome() {
  return (
    <div className="bg-[#eef5fb] text-[#10254c]">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Skip to content</a>
      <header className="bg-white shadow-sm [--header-red:#ff2511]">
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
            </div>
          </div>
        </div>
        <div className="px-2.5 py-2 sm:py-2.5">
          <nav aria-label="Product categories" className="flex min-h-[46px] items-center justify-center divide-x divide-white/65 bg-[var(--header-red)] text-sm font-semibold text-white">
            <a href="#appliances" className="px-3 underline-offset-4 hover:underline sm:px-6">Appliances</a>
            <a href="#motorcycles" className="px-3 underline-offset-4 hover:underline sm:px-6">Motorcycles</a>
            <a href="#bajaj" className="px-3 underline-offset-4 hover:underline sm:px-6">Bajaj</a>
          </nav>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-7xl px-4 pb-14 pt-6 sm:px-8 sm:pt-9">
        <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
          <FeaturedCarousel />
          <aside className="relative isolate flex min-h-56 flex-col justify-end overflow-hidden rounded-3xl bg-[#d9ebfe] p-6 sm:p-8">
            <Truck aria-hidden="true" strokeWidth={1} className="absolute -right-8 top-2 -z-10 size-56 -rotate-12 text-[#215a9c]/20" />
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#244b79]">Bajaj three-wheelers</p>
            <h2 className="mt-2 max-w-[13ch] text-3xl font-bold leading-tight tracking-tight">Ready for your next trip.</h2>
            <a href="#bajaj" className="mt-4 inline-flex w-fit items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold hover:bg-[#f1f7ff]">Explore Bajaj <ArrowUpRight aria-hidden="true" className="size-4" /></a>
          </aside>
        </div>

        <section aria-labelledby="category-title" className="mt-11">
          <h2 id="category-title" className="text-2xl font-bold tracking-tight">Shop by category</h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 min-[420px]:grid-cols-3 lg:grid-cols-6">
            {collections.map(({ label, id, Icon }) => (
              <li key={id}>
                <a href={`#${id}`} className="group flex h-full min-h-28 flex-col items-center justify-center gap-2 rounded-2xl border border-[#d9e6f2] bg-white p-3 text-center text-sm font-semibold hover:border-[#9ab8dd] hover:bg-[#f8fbff]">
                  <Icon aria-hidden="true" className="size-9 text-[#315c91] transition-transform group-hover:-translate-y-0.5" strokeWidth={1.5} />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <BrandMarquee />

        <section id="appliances" aria-labelledby="appliances-title" className="mt-12 scroll-mt-6">
          <h2 id="appliances-title" className="text-2xl font-bold tracking-tight">Featured appliances</h2>
          <p className="mt-1 text-sm text-slate-600">Sample catalog and prices</p>
          <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {appliances.map(({ id, name, brand, price, Icon }) => (
              <li key={id} id={id} tabIndex={-1} className="scroll-mt-6 overflow-hidden rounded-2xl border border-[#d9e6f2] bg-white target:border-[#315c91]">
                <div className="grid aspect-[4/3] place-items-center bg-[#e4eff9]">
                  <Icon aria-hidden="true" strokeWidth={1} className="size-16 text-[#315c91] sm:size-24" />
                </div>
                <div className="p-3 sm:p-4">
                  <p className="text-xs font-semibold text-slate-600">{brand}</p>
                  <h3 className="mt-1 text-sm font-semibold leading-snug sm:text-base">{name}</h3>
                  <p className="mt-2 text-base font-bold text-[#ad2620]">{price}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {[{ id: 'motorcycles', title: 'Motorcycles', text: 'Find a model for your commute or weekend rides.', Icon: Bike }, { id: 'bajaj', title: 'Bajaj', text: 'Explore three-wheelers for passengers and cargo.', Icon: Truck }].map(({ id, title, text, Icon }) => (
            <section key={id} id={id} aria-labelledby={`${id}-title`} className="relative isolate scroll-mt-6 overflow-hidden rounded-2xl bg-[#132b54] p-6 text-white">
              <Icon aria-hidden="true" strokeWidth={1} className="absolute -bottom-6 -right-6 -z-10 size-40 text-sky-200/20" />
              <h2 id={`${id}-title`} className="text-2xl font-bold">{title}</h2>
              <p className="mt-2 max-w-[25ch] text-sm text-slate-200">{text}</p>
              <a href="https://desstrongmotors.com/contact-us/" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-sky-100 hover:underline">Ask about availability <ArrowRight aria-hidden="true" className="size-4" /></a>
            </section>
          ))}
        </div>
      </main>

      <footer className="bg-[#10254c] text-white">
        <div className="border-b border-[#d9e6f2] bg-white text-[#10254c]">
          <div className="mx-auto grid max-w-7xl gap-4 px-4 py-5 text-sm font-semibold sm:grid-cols-3 sm:px-8">
            <a href="https://desstrongmotors.com/contact-us/" className="inline-flex items-center gap-2 hover:underline"><Headphones aria-hidden="true" className="size-5 text-[#315c91]" /> Help center</a>
            <a href="https://desstrongmotors.com/locator/" className="inline-flex items-center gap-2 hover:underline"><MapPin aria-hidden="true" className="size-5 text-[#315c91]" /> Find our nearest store</a>
            <a href="https://desstrongmotors.com/service-center/" className="inline-flex items-center gap-2 hover:underline"><ShieldCheck aria-hidden="true" className="size-5 text-[#315c91]" /> Service and support</a>
          </div>
        </div>
        <div className="mx-auto grid max-w-7xl gap-9 px-4 py-10 text-sm sm:grid-cols-3 sm:px-8">
          <section aria-labelledby="footer-social">
            <h2 id="footer-social" className="font-bold">Connect with us</h2>
            <ul className="mt-3 space-y-2 text-slate-200">
              <li><a href="https://www.facebook.com/desstrongmotors/" className="hover:underline">Facebook <ArrowUpRight aria-hidden="true" className="inline size-3" /></a></li>
              <li><a href="https://www.instagram.com/desstrongmotors_/" className="hover:underline">Instagram <ArrowUpRight aria-hidden="true" className="inline size-3" /></a></li>
              <li><a href="https://www.tiktok.com/@desstrongmotors" className="hover:underline">TikTok <ArrowUpRight aria-hidden="true" className="inline size-3" /></a></li>
            </ul>
          </section>
          <section aria-labelledby="footer-contact">
            <h2 id="footer-contact" className="font-bold">Contact information</h2>
            <address className="mt-3 space-y-2 not-italic text-slate-200">
              <p className="flex gap-2"><MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" /> Alano Corner Jamisola St., Pagadian City</p>
              <p><a href="tel:+639701929564" className="inline-flex items-center gap-2 hover:underline"><Phone aria-hidden="true" className="size-4" /> (+63) 970 192 9564</a></p>
              <p><a href="mailto:info@desstrongmotors.com" className="inline-flex items-center gap-2 hover:underline"><Mail aria-hidden="true" className="size-4" /> info@desstrongmotors.com</a></p>
            </address>
          </section>
          <section aria-labelledby="footer-information">
            <h2 id="footer-information" className="font-bold">Information</h2>
            <ul className="mt-3 space-y-2 text-slate-200">
              {companyLinks.map(({ label, href }) => <li key={href}><a href={href} className="hover:underline">{label}</a></li>)}
            </ul>
          </section>
        </div>
        <div className="bg-[#d73128] px-4 py-3 text-center text-xs font-semibold">© 2026 DES Strong Motors, Inc.</div>
      </footer>
    </div>
  )
}
