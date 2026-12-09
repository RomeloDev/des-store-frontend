'use client'

import Link from 'next/link'
import { ChevronDown } from 'lucide-react'
import type { MouseEvent, PointerEvent } from 'react'
import type { CategoryTreeNode } from '@/features/storefront/types'
import styles from './StorefrontNav.module.css'

interface StorefrontNavProps {
  categories: CategoryTreeNode[]
}

const dropdownHighlight =
  'hover:bg-blue-700 hover:text-white focus-visible:bg-blue-700 focus-visible:text-white active:bg-blue-700 active:text-white'
const submenuItem = `block rounded-lg px-3 py-2 ${dropdownHighlight}`

function openOnMouseEnter(event: PointerEvent<HTMLDetailsElement>) {
  if (event.pointerType === 'mouse') event.currentTarget.open = true
}

function closeOnMouseLeave(event: PointerEvent<HTMLDetailsElement>) {
  if (
    event.pointerType === 'mouse' &&
    !event.currentTarget.querySelector(':focus-visible')
  ) {
    event.currentTarget.open = false
  }
}

function keepOpenOnMouseClick(event: MouseEvent<HTMLElement>) {
  if ('pointerType' in event.nativeEvent && event.nativeEvent.pointerType === 'mouse') {
    event.preventDefault()
  }
}

function CategorySubmenu({
  node,
  isTopLevel = false,
}: {
  node: CategoryTreeNode
  isTopLevel?: boolean
}) {
  if (node.children.length === 0) {
    return (
      <Link
        href={node.href}
        className={
          isTopLevel
            ? 'inline-flex min-h-[46px] items-center rounded-lg px-2 focus-visible:outline-2 focus-visible:outline-white'
            : submenuItem
        }
      >
        {node.name}
      </Link>
    )
  }

  return (
    <details
      className={isTopLevel ? `relative ${styles.dropdown}` : `group/submenu ${styles.dropdown}`}
      onPointerEnter={openOnMouseEnter}
      onPointerLeave={closeOnMouseLeave}
    >
      <summary
        onClick={keepOpenOnMouseClick}
        className={
          isTopLevel
            ? 'flex min-h-[46px] cursor-pointer list-none items-center gap-2 rounded-lg px-2 focus-visible:outline-2 focus-visible:outline-white [&::-webkit-details-marker]:hidden'
            : `flex cursor-pointer list-none items-center justify-between gap-2 rounded-lg px-3 py-2 focus-visible:outline-2 focus-visible:outline-blue-700 group-open/submenu:bg-blue-700 group-open/submenu:text-white [&::-webkit-details-marker]:hidden ${dropdownHighlight}`
        }
      >
        {node.name}
        <ChevronDown
          aria-hidden="true"
          className={isTopLevel ? 'size-4' : 'size-4 sm:-rotate-90'}
        />
      </summary>
      <ul
        aria-label={isTopLevel ? undefined : `${node.name} subcategories`}
        className={
          isTopLevel
            ? 'absolute left-1/2 z-20 w-52 -translate-x-1/2 rounded-xl border border-slate-200 bg-white p-1.5 text-[#10254c] shadow-lg'
            : "relative z-20 mx-2 my-1.5 rounded-lg border border-slate-200 bg-white p-1 text-[#10254c] shadow-md sm:absolute sm:left-full sm:top-0 sm:my-0 sm:mr-0 sm:ml-1.5 sm:w-48 sm:shadow-lg sm:before:absolute sm:before:inset-y-0 sm:before:-left-3 sm:before:w-3 sm:before:content-['']"
        }
      >
        <li>
          <Link href={node.href} className={submenuItem}>
            All {node.name}
          </Link>
        </li>
        {node.children.map((child) => (
          <li key={child.slug} className="relative">
            <CategorySubmenu node={child} />
          </li>
        ))}
      </ul>
    </details>
  )
}

export default function StorefrontNav({ categories }: StorefrontNavProps) {
  return (
    <nav aria-label="Product categories" className="bg-[var(--header-red)] text-sm font-semibold text-white">
      <ul className="flex min-h-[46px] flex-wrap items-center justify-center gap-x-5 px-3 sm:gap-x-8">
        <li>
          <Link
            href="/"
            className="inline-flex min-h-[46px] items-center rounded-lg px-2 focus-visible:outline-2 focus-visible:outline-white"
          >
            Home
          </Link>
        </li>
        {categories.length === 0 ? (
          <li>
            <span className="inline-flex min-h-[46px] items-center px-2 text-white/90">
              No categories available
            </span>
          </li>
        ) : (
          categories.map((category) => (
            <li key={category.slug}>
              <CategorySubmenu node={category} isTopLevel />
            </li>
          ))
        )}
      </ul>
    </nav>
  )
}
