'use client'

import { ChevronsLeft, ChevronsRight } from 'lucide-react'

interface PaginationBarProps {
  currentPage: number
  lastPage: number
  isLoading?: boolean
  onPageChange: (page: number) => void
}

function buildPageItems(current: number, last: number): Array<number | 'ellipsis'> {
  if (last <= 7) {
    return Array.from({ length: last }, (_, idx) => idx + 1)
  }

  const items: Array<number | 'ellipsis'> = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(last - 1, current + 1)

  if (start > 2) items.push('ellipsis')
  for (let p = start; p <= end; p += 1) items.push(p)
  if (end < last - 1) items.push('ellipsis')
  items.push(last)

  return items
}

export default function PaginationBar({
  currentPage,
  lastPage,
  isLoading = false,
  onPageChange,
}: PaginationBarProps) {
  if (lastPage <= 1) return null

  const items = buildPageItems(currentPage, lastPage)
  const baseButton =
    'inline-flex h-8 min-w-8 items-center justify-center rounded border px-2.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50'

  return (
    <nav aria-label="Pagination" className="mt-5 flex flex-wrap items-center gap-1.5">
      {currentPage > 1 && (
        <button
          type="button"
          disabled={isLoading}
          onClick={() => onPageChange(currentPage - 1)}
          aria-label="Previous page"
          className={`${baseButton} border-[#d9e6f2] bg-white text-[#10254c] hover:bg-[#f1f7ff]`}
        >
          <ChevronsLeft aria-hidden="true" className="size-3.5" />
        </button>
      )}

      {items.map((item, idx) =>
        item === 'ellipsis' ? (
          <span
            key={`ellipsis-${idx}`}
            aria-hidden="true"
            className="px-1.5 text-xs font-semibold text-slate-500"
          >
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            disabled={isLoading}
            onClick={() => onPageChange(item)}
            aria-current={item === currentPage ? 'page' : undefined}
            className={`${baseButton} ${
              item === currentPage
                ? 'border-[#e03e2f] bg-[#e03e2f] text-white'
                : 'border-[#d9e6f2] bg-white text-[#10254c] hover:bg-[#f1f7ff]'
            }`}
          >
            {item}
          </button>
        ),
      )}

      {currentPage < lastPage && (
        <button
          type="button"
          disabled={isLoading}
          onClick={() => onPageChange(currentPage + 1)}
          aria-label="Next page"
          className={`${baseButton} border-[#d9e6f2] bg-white text-[#10254c] hover:bg-[#f1f7ff]`}
        >
          <ChevronsRight aria-hidden="true" className="size-3.5" />
        </button>
      )}
    </nav>
  )
}

