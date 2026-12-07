'use client'

import { useState } from 'react'
import { ArrowLeft, ArrowRight, Bike, Refrigerator, WashingMachine } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'

const slides = [
  {
    label: 'Home appliances',
    title: 'A better everyday starts at home.',
    description: 'Explore appliances for cooler rooms, fresher food, and easier laundry days.',
    link: '#appliances',
    action: 'Explore appliances',
    Art: Refrigerator,
    Detail: WashingMachine,
  },
  {
    label: 'Motorcycles & Bajaj',
    title: 'Find your next ride.',
    description: 'Explore motorcycles and three-wheelers for daily trips and work.',
    link: '#motorcycles',
    action: 'Explore motorcycles',
    Art: Bike,
    Detail: null,
  },
]

export default function FeaturedCarousel() {
  const [index, setIndex] = useState(0)
  const { label, title, description, link, action, Art, Detail } = slides[index]

  function move(direction: number) {
    setIndex((current) => (current + direction + slides.length) % slides.length)
  }

  return (
    <section aria-label="Featured collections" className="relative isolate min-h-[340px] overflow-hidden rounded-3xl bg-[#10254c] px-6 pb-20 pt-9 text-white sm:px-10 sm:pt-12">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_86%_43%,#459ae6_0%,#1e4e89_29%,#10254c_65%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 bottom-8 -z-10 flex -rotate-12 items-end gap-2 text-white/20 sm:right-5 sm:text-white/40">
        {Detail && <Detail className="size-24 sm:size-36" strokeWidth={0.8} />}
        <Art className="size-44 sm:size-60" strokeWidth={0.8} />
      </div>
      <div aria-live="polite" className="max-w-sm">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-sky-200">{label}</p>
        <h1 className="text-4xl font-bold leading-[1.02] tracking-tight sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-100 sm:text-base">{description}</p>
        <a href={link} className={buttonVariants({ size: 'lg', className: 'mt-6 h-11 rounded-full bg-[#de3129] px-5 text-white hover:bg-[#bd241e]' })}>
          {action}<ArrowRight aria-hidden="true" />
        </a>
      </div>
      <div className="absolute bottom-5 right-5 flex items-center gap-2">
        <span className="mr-1 text-xs tabular-nums text-slate-100">{index + 1} / {slides.length}</span>
        <Button type="button" variant="outline" size="icon" aria-label="Previous feature" onClick={() => move(-1)} className="rounded-full border-white/35 bg-[#18385e] text-white hover:bg-white hover:text-slate-900">
          <ArrowLeft aria-hidden="true" />
        </Button>
        <Button type="button" variant="outline" size="icon" aria-label="Next feature" onClick={() => move(1)} className="rounded-full border-white/35 bg-[#18385e] text-white hover:bg-white hover:text-slate-900">
          <ArrowRight aria-hidden="true" />
        </Button>
      </div>
    </section>
  )
}
