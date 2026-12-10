import type { HomepageSlideGroups } from '@/features/storefront/types'
import FeaturedCarouselSlot from './FeaturedCarouselSlot'

interface FeaturedCarouselProps {
  slides: HomepageSlideGroups
}

const slots = ['wide', 'square'] as const

export default function FeaturedCarousel({ slides }: FeaturedCarouselProps) {
  const populatedSlots = slots.filter((slot) => slides[slot].length > 0)
  if (populatedSlots.length === 0) return null

  const twoColumns = populatedSlots.length === 2

  return (
    <section
      aria-label="Homepage promotions"
      className={`grid items-start gap-4 ${twoColumns ? 'lg:grid-cols-[minmax(0,16fr)_minmax(0,9fr)]' : ''}`}
    >
      {populatedSlots.map((slot, slotIndex) => (
        <FeaturedCarouselSlot
          key={slot}
          slot={slot}
          slides={slides[slot]}
          sharesRow={twoColumns}
          preloadFirstSlide={slotIndex === 0}
        />
      ))}
    </section>
  )
}
