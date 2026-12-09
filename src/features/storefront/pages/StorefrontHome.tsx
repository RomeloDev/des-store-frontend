import { AirVent, ArrowRight, ArrowUpRight, Bike, Fan, Headphones, Mail, MapPin, Phone, Refrigerator, ShieldCheck, Truck, Tv, WashingMachine } from 'lucide-react'
import FeaturedCarousel from '../components/FeaturedCarousel'
import BrandMarquee from '../components/BrandMarquee'
import StorefrontFooter from '../components/StorefrontFooter';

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

export default function StorefrontHome() {
  return (
    <div className="bg-[#eef5fb] text-[#10254c]">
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

      <StorefrontFooter />
    </div>
  )
}
