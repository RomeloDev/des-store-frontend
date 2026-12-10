'use client'

import Image from 'next/image'
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { AirVent, Pause, Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from '@/components/ui/carousel'
import type { ProductImage } from '@/features/storefront/types'

interface ProductGalleryProps {
  productName: string
  brandName: string
  images: ProductImage[]
  onSale?: boolean
}

const autoplayDelay = 20_000
const reducedMotionQuery = '(prefers-reduced-motion: reduce)'

function subscribeToMotionPreference(onChange: () => void) {
  const preference = window.matchMedia(reducedMotionQuery)
  preference.addEventListener('change', onChange)
  return () => preference.removeEventListener('change', onChange)
}

export default function ProductGallery({
  productName,
  brandName,
  images,
  onSale = false,
}: ProductGalleryProps) {
  const slides = images.filter(({ path }) => Boolean(path))
  const canRotate = slides.length > 1
  const [api, setApi] = useState<CarouselApi>()
  const [playPreference, setPlayPreference] = useState<boolean | null>(null)
  const [isHovered, setIsHovered] = useState(false)
  const prefersReducedMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => false,
  )
  const subscribeToSelection = useCallback((onChange: () => void) => {
    api?.on('select', onChange)
    api?.on('reInit', onChange)
    return () => {
      api?.off('select', onChange)
      api?.off('reInit', onChange)
    }
  }, [api])
  const selectedIndex = useSyncExternalStore(
    subscribeToSelection,
    () => api?.selectedScrollSnap() ?? 0,
    () => 0,
  )
  const autoplay = canRotate && (playPreference ?? !prefersReducedMotion)
  const isRotating = autoplay && !isHovered

  useEffect(() => {
    if (!api || !isRotating) return

    const timeout = window.setTimeout(() => {
      if (api.canScrollNext()) api.scrollNext(prefersReducedMotion)
      else api.scrollTo(0, prefersReducedMotion)
    }, autoplayDelay)
    return () => window.clearTimeout(timeout)
  }, [api, isRotating, prefersReducedMotion, selectedIndex])

  return (
    <Carousel
      aria-label={`${productName} images`}
      opts={{ loop: canRotate, watchDrag: canRotate }}
      setApi={setApi}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setIsHovered(true)
      }}
      onPointerLeave={() => setIsHovered(false)}
      onFocusCapture={(event) => {
        if (event.target.matches(':focus-visible') && !event.currentTarget.contains(event.relatedTarget)) {
          setPlayPreference(false)
        }
      }}
      className="flex min-w-0 flex-col gap-3"
    >
      <div className="relative overflow-hidden rounded-2xl border border-[#d9e6f2] bg-white">
        {/* {canRotate && (
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={autoplay ? 'Pause slideshow' : 'Play slideshow'}
            onClick={() => setPlayPreference(!autoplay)}
            className="absolute right-3 bottom-3 z-10 size-10 rounded-full bg-white/95"
          >
            {autoplay ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          </Button>
        )} */}

        <span className="pointer-events-none absolute left-4 top-4 z-10 rounded-md bg-[#eef5fb] px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-[#10254c]">
          {brandName}
        </span>
        {onSale && (
          <span className="pointer-events-none absolute right-4 top-4 z-10 rounded-full bg-[#ffe600] px-3 py-1 text-xs font-bold text-[#10254c] shadow-sm">
            Sale!
          </span>
        )}

        {slides.length > 0 ? (
          <CarouselContent className="ml-0 touch-pan-y" aria-live={isRotating ? 'off' : 'polite'}>
            {slides.map((image, index) => (
              <CarouselItem
                key={`${image.path}-${index}`}
                className="pl-0"
                aria-label={`${index + 1} of ${slides.length}`}
                aria-hidden={index !== selectedIndex}
              >
                <div className="relative aspect-square">
                  <Image
                    src={image.path}
                    alt={image.alt_text || productName}
                    fill
                    unoptimized
                    preload={index === 0}
                    sizes="(min-width: 1024px) 460px, 92vw"
                    className="object-contain p-8 sm:p-12"
                  />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
        ) : (
          <div className="grid aspect-square place-content-center justify-items-center gap-2 px-4 text-center text-[#315c91]">
            <AirVent aria-hidden="true" strokeWidth={1} className="size-28 sm:size-36" />
            <span className="text-xs font-medium text-slate-500">Product image coming soon</span>
          </div>
        )}

        {canRotate && (
          <>
            <CarouselPrevious size="icon" className="left-3! size-10 bg-white/95" />
            <CarouselNext size="icon" className="right-3! size-10 bg-white/95" />
          </>
        )}
      </div>

      {slides.length > 0 && (
        <ul aria-label="Product thumbnails" className="flex gap-2 overflow-x-auto p-1">
          {slides.map((image, index) => (
            <li key={`${image.path}-${index}`} className="shrink-0">
              <button
                type="button"
                onClick={() => api?.scrollTo(index, prefersReducedMotion)}
                aria-label={`View image ${index + 1} of ${slides.length}`}
                aria-current={index === selectedIndex ? 'true' : undefined}
                className="relative block size-16 overflow-hidden rounded-lg border border-[#d9e6f2] bg-white hover:border-[#9ab8dd] focus-visible:outline-2 focus-visible:outline-[#1429a6] aria-current:border-[#1429a6] aria-current:ring-2 aria-current:ring-[#1429a6]/25"
              >
                <Image
                  src={image.path}
                  alt=""
                  fill
                  unoptimized
                  sizes="64px"
                  className="object-contain p-1"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Carousel>
  )
}

