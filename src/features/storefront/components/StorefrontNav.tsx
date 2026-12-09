'use client'

import { ChevronDown } from 'lucide-react'
import type { MouseEvent, PointerEvent } from 'react'
import styles from './StorefrontNav.module.css'

interface NavigationLink {
  name: string
  slug: string
  href?: string
}

interface StorefrontNavProps {
  categories: Array<NavigationLink & { children: NavigationLink[] }>
}

const dropdownHighlight = 'hover:bg-blue-700 hover:text-white focus-visible:bg-blue-700 focus-visible:text-white active:bg-blue-700 active:text-white'
const submenuItem = `block rounded-lg px-3 py-2 ${dropdownHighlight}`

function openOnMouseEnter(event: PointerEvent<HTMLDetailsElement>) {
  if (event.pointerType === 'mouse') event.currentTarget.open = true
}

function closeOnMouseLeave(event: PointerEvent<HTMLDetailsElement>) {
  if (event.pointerType === 'mouse' && !event.currentTarget.querySelector(':focus-visible')) {
    event.currentTarget.open = false
  }
}

function keepOpenOnMouseClick(event: MouseEvent<HTMLElement>) {
  if ('pointerType' in event.nativeEvent && event.nativeEvent.pointerType === 'mouse') {
    event.preventDefault()
  }
}

function hasNestedLinks(link: NavigationLink): link is NavigationLink & { children: NavigationLink[] } {
  return 'children' in link && Array.isArray(link.children) && link.children.length > 0
}

export default function StorefrontNav({ categories }: StorefrontNavProps) {
  if (categories.length === 0) {
    return <p role="status" className="grid min-h-[46px] place-items-center bg-[var(--header-red)] text-sm text-white">No categories available</p>
  }

  return (
    <nav aria-label="Product categories" className="bg-[var(--header-red)] text-sm font-semibold text-white">
      <ul className="flex min-h-[46px] flex-wrap items-center justify-center gap-x-5 px-3 sm:gap-x-8">
        {categories.map(({ name, slug, href, children }) => (
          <li key={slug}>
            {children.length > 0 ? (
              <details className={`relative ${styles.dropdown}`} onPointerEnter={openOnMouseEnter} onPointerLeave={closeOnMouseLeave}>
                <summary onClick={keepOpenOnMouseClick} className="flex min-h-[46px] cursor-pointer list-none items-center gap-2 rounded-lg px-2 focus-visible:outline-2 focus-visible:outline-white [&::-webkit-details-marker]:hidden">
                  {name}
                  <ChevronDown aria-hidden="true" className="size-4" />
                </summary>
                <ul className="absolute left-1/2 z-20 w-48 -translate-x-1/2 rounded-xl border border-slate-200 bg-white p-1.5 text-[#10254c] shadow-lg">
                  {href && <li><a href={href} className={submenuItem}>All {name}</a></li>}
                  {children.map((child) => (
                    <li key={child.slug} className="relative">
                      {hasNestedLinks(child) ? (
                        <details className={`group/submenu ${styles.dropdown}`} onPointerEnter={openOnMouseEnter} onPointerLeave={closeOnMouseLeave}>
                          <summary onClick={keepOpenOnMouseClick} className={`flex cursor-pointer list-none items-center justify-between gap-2 rounded-lg px-3 py-2 focus-visible:outline-2 focus-visible:outline-blue-700 group-open/submenu:bg-blue-700 group-open/submenu:text-white [&::-webkit-details-marker]:hidden ${dropdownHighlight}`}>
                            {child.name}
                            <ChevronDown aria-hidden="true" className="size-4 sm:-rotate-90" />
                          </summary>
                          <ul aria-label={`${child.name} subcategories`} className="relative z-20 mx-2 my-1.5 rounded-lg border border-slate-200 bg-white p-1 text-[#10254c] shadow-md sm:absolute sm:left-full sm:top-0 sm:my-0 sm:mr-0 sm:ml-1.5 sm:w-44 sm:shadow-lg sm:before:absolute sm:before:inset-y-0 sm:before:-left-3 sm:before:w-3 sm:before:content-['']">
                            {child.href && <li><a href={child.href} className={submenuItem}>All {child.name}</a></li>}
                            {child.children.map((nested) => (
                              <li key={nested.slug}>
                                {nested.href
                                  ? <a href={nested.href} className={submenuItem}>{nested.name}</a>
                                  : <span className={submenuItem}>{nested.name}</span>}
                              </li>
                            ))}
                          </ul>
                        </details>
                      ) : child.href ? (
                        <a href={child.href} className={submenuItem}>{child.name}</a>
                      ) : (
                        <span className={submenuItem}>{child.name}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </details>
            ) : href ? (
              <a href={href} className="inline-flex min-h-[46px] items-center rounded-lg px-2 focus-visible:outline-2 focus-visible:outline-white">{name}</a>
            ) : (
              <span className="inline-flex min-h-[46px] items-center rounded-lg px-2">{name}</span>
            )}
          </li>
        ))}
      </ul>
    </nav>
  )
}
