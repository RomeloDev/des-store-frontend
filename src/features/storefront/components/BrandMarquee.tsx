'use client'

import Image from 'next/image'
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
  { name: 'Samsung', file: 'samsung.png' },
  { name: 'Sony', file: 'sony.png' },
  { name: 'LG', file: 'lg.png' },
  { name: 'TCL', file: 'tcl.png' },
  { name: 'Skyworth', file: 'skyworth.png' },
  { name: 'Fujidenzo', file: 'fujidenzo.png' },
  { name: 'Astron', file: 'astron.png' },
  { name: 'DbAudio', file: 'dbaudio.png' },
  { name: 'Devant', file: 'devant.png' },
  { name: 'Hisense', file: 'hisense.png' },
  { name: 'Pensonic', file: 'pensonic.png' },
  { name: 'Markes', file: 'markes.png' },
  { name: 'La Germania', file: 'la-germania.png' },
  { name: 'Haier', file: 'haier.png' },
  { name: 'fabriano', file: 'fabriano.png' },
  { name: 'Dowell', file: 'dowell.png' },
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
