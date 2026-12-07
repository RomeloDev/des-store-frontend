'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Pause, Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import styles from './BrandMarquee.module.css'

const brands = [
  { name: 'Panasonic', file: 'panasonic.png' },
  { name: 'Sharp', file: 'sharp.png' },
  { name: 'Honda', file: 'honda.png' },
  { name: 'Yamaha', file: 'yamaha.png' },
  { name: 'Suzuki', file: 'suzuki.png' },
  { name: 'Kawasaki', file: 'kawasaki.png' },
  { name: 'Bajaj', file: 'bajaj.png' },
  { name: 'Hatasu', file: 'hatasu.jpg' },
]

export default function BrandMarquee() {

  return (
    <section aria-labelledby="brands-title" className="mt-10">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id="brands-title" className="text-2xl font-bold tracking-tight">Featured brands</h2>
      </div>
      <div className="overflow-hidden rounded-2xl border border-[#d9e6f2] bg-white">
        <div className={styles.track}>
          {[false, true].map((duplicate) => (
            <ul
              key={String(duplicate)}
              aria-hidden={duplicate || undefined}
              className={duplicate ? `${styles.group} ${styles.duplicate}` : styles.group}
            >
              {brands.map(({ name, file }) => (
                <li key={name} className="grid min-w-32 flex-1 place-items-center px-4 py-4">
                  <div className="relative h-10 w-24 sm:h-12 sm:w-28">
                    <Image src={`/brand-logo/${file}`} alt={duplicate ? '' : name} fill sizes="(min-width: 640px) 112px, 96px" className="object-contain" />
                  </div>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  )
}
