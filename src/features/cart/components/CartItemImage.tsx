import Image from 'next/image'
import { ImageOff } from 'lucide-react'

export default function CartItemImage({ path }: { path: string | null }) {
  return (
    <span className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-lg bg-[#eef5fb]">
      {path
        ? <Image src={path} alt="" fill sizes="64px" unoptimized className="object-contain p-1" />
        : <ImageOff aria-hidden="true" className="size-6 text-slate-500" />}
    </span>
  )
}
