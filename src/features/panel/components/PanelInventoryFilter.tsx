import Link from 'next/link'
import { panelInventoryHref } from '@/features/panel/inventory'

interface PanelInventoryFilterProps {
  branch?: number
  invalid?: boolean
}

export default function PanelInventoryFilter({ branch, invalid }: PanelInventoryFilterProps) {
  return (
    <form action={panelInventoryHref()} className="mb-4 rounded-xl border border-[#E2E8F0] bg-white p-4">
      <label htmlFor="inventory-branch" className="block text-sm font-semibold text-[#333333]">Branch ID</label>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <input id="inventory-branch" name="branch_id" inputMode="numeric" pattern="0*[1-9][0-9]*"
          defaultValue={branch} placeholder="All branches" aria-invalid={invalid || undefined}
          aria-describedby={invalid ? 'inventory-branch-error' : undefined}
          className="min-h-10 w-36 rounded-lg border border-[#E2E8F0] px-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0]" />
        <button type="submit"
          className="min-h-10 rounded-lg bg-[#0033A0]/8 px-3 text-sm font-semibold text-[#0033A0] hover:bg-[#0033A0]/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0]">
          Apply filter
        </button>
        {(branch !== undefined || invalid) && (
          <Link href={panelInventoryHref()} prefetch={false}
            className="rounded-sm px-2 py-2 text-sm font-semibold text-[#0033A0] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033A0]">
            Clear filter
          </Link>
        )}
      </div>
      {invalid && <p id="inventory-branch-error" role="alert" className="mt-2 text-sm text-red-800">Enter an existing branch ID.</p>}
    </form>
  )
}
