import Image from 'next/image'

export default function PanelBrand() {
  return (
    <div className="flex shrink-0 items-center gap-3">
      <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg bg-white p-1 group-data-[surface=sidebar]/brand:contents">
        <Image src="/logo/smct%20new.png" width={36} height={36} alt="SMCT" className="max-h-9 w-auto object-contain group-data-[surface=sidebar]/brand:max-h-8" />
      </span>
      <span aria-hidden="true" className="hidden h-5 w-px bg-slate-200 group-data-[surface=sidebar]/brand:block" />
      <Image src="/logo/DSM-Logo.jpg" width={132} height={34} alt="DES Strong Motors" className="h-auto w-[116px] rounded-sm sm:w-[132px] group-data-[surface=sidebar]/brand:rounded-none" />
    </div>
  )
}
