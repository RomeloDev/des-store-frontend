'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from '@/components/ui/carousel'
import type { HomepageSlide, HomepageSlideGroups } from '@/features/storefront/types'

interface FeaturedCarouselSlotProps {
  slot: keyof HomepageSlideGroups
  slides: HomepageSlide[]
  sharesRow: boolean
  preloadFirstSlide: boolean
}

const autoplayDelay = 5_000
const reducedMotionQuery = '(prefers-reduced-motion: reduce)'

function subscribeToMotionPreference(onChange: () => void) {
  const preference = window.matchMedia(reducedMotionQuery)
  preference.addEventListener('change', onChange)
  return () => preference.removeEventListener('change', onChange)
}

export default function FeaturedCarouselSlot({
  slot,
  slides,
  sharesRow,
  preloadFirstSlide,
}: FeaturedCarouselSlotProps) {
  const isWide = slot === 'wide'
  const multipleSlides = slides.length > 1
  const maxWidth = isWide ? 'max-w-4xl' : sharesRow ? 'max-w-md lg:max-w-none' : 'max-w-md'
  const [api, setApi] = useState<CarouselApi>()
  const [hasKeyboardFocus, setHasKeyboardFocus] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const prefersReducedMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => false,
  )
  const isRotating = multipleSlides && !prefersReducedMotion && !isHovered && !hasKeyboardFocus

  useEffect(() => {
    if (!api || !isRotating) return

    const carousel = api
    let timer: number | undefined
    function scheduleNextSlide() {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        if (carousel.canScrollNext()) carousel.scrollNext()
        else carousel.scrollTo(0)
      }, autoplayDelay)
    }

    scheduleNextSlide()
    carousel.on('select', scheduleNextSlide).on('reInit', scheduleNextSlide)
    return () => {
      window.clearTimeout(timer)
      carousel.off('select', scheduleNextSlide).off('reInit', scheduleNextSlide)
    }
  }, [api, isRotating])

  return (
    <Carousel
      aria-label={isWide ? 'Featured collections' : 'Featured offers'}
      opts={{ loop: multipleSlides, watchDrag: multipleSlides }}
      setApi={setApi}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setIsHovered(true)
      }}
      onPointerLeave={() => setIsHovered(false)}
      onFocusCapture={(event) => setHasKeyboardFocus(event.target.matches(':focus-visible'))}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setHasKeyboardFocus(false)
        }
      }}
      className={`mx-auto w-full min-w-0 overflow-hidden rounded-2xl border border-[#d9e6f2] bg-white ${maxWidth}`}
    >
      <CarouselContent className="ml-0 touch-pan-y" aria-live={isRotating ? 'off' : 'polite'}>
        {slides.map((slide, index) => (
          <CarouselItem key={slide.id} className="pl-0" aria-label={`${index + 1} of ${slides.length}`}>
            <Link
              href={slide.link_url}
              aria-label={slide.title}
              className={`relative block focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#1429a6] ${isWide ? 'aspect-video' : 'aspect-square'}`}
            >
              <Image
                src={slide.image_url}
                alt={slide.alt_text ?? ''}
                fill
                unoptimized
                preload={preloadFirstSlide && index === 0}
                sizes={isWide ? '(min-width: 1024px) 800px, 100vw' : '(min-width: 480px) 448px, 100vw'}
                className="object-contain"
              />
            </Link>
          </CarouselItem>
        ))}
      </CarouselContent>
      {multipleSlides && (
        <>
          <CarouselPrevious size="icon" className="left-3! size-10 bg-white/95" />
          <CarouselNext size="icon" className="right-3! size-10 bg-white/95" />
        </>
      )}
    </Carousel>
  )
}
