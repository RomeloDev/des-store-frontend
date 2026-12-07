'use client';

import type { Category, CategoryFilter } from '@/features/products/types';

interface FilterBarProps {
    category: CategoryFilter;
    categories: Category[];
    search: string;
    onCategoryChange: (value: CategoryFilter) => void;
    onSearchChange: (value: string) => void;
}

const pillBase =
    'inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-zinc-950';

export default function FilterTable({ category, categories, search, onCategoryChange, onSearchChange }: FilterBarProps) {

    const options: CategoryFilter[] = ['all', ...categories];

    return (
        <>
            <div className="min-w-0 flex-1">
                <label htmlFor="product-search" className="sr-only">
                    Search products
                </label>
                <div className="relative">
                    <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
                        />
                    </svg>
                    <input
                        id="product-search"
                        type="search"
                        autoComplete="off"
                        placeholder="Search products..."
                        value={search}
                        onChange={(event) => onSearchChange(event.target.value)}
                        className="h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50/80 pl-9 pr-3 text-sm text-zinc-900 outline-none transition-colors duration-150 placeholder:text-zinc-500 hover:border-zinc-300 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/25 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:placeholder:text-zinc-400 dark:hover:border-zinc-600 dark:focus:bg-zinc-950"
                    />
                </div>
            </div>

            <div
                role="group"
                aria-label="Filter by category"
                className="flex flex-wrap items-center gap-1.5"
            >
                {options.map((option) => {
                    const isActive = category === option;
                    const label = option === 'all' ? 'All' : option;

                    return (
                        <button
                            key={option}
                            type="button"
                            aria-pressed={isActive}
                            onClick={() => onCategoryChange(option)}
                            className={`${pillBase} ${
                                isActive
                                    ? 'bg-indigo-600 text-white shadow-sm hover:bg-indigo-500'
                                    : 'bg-white text-zinc-600 ring-1 ring-inset ring-zinc-200 hover:bg-zinc-50 hover:text-zinc-900 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-50'
                            }`}
                        >
                            {label}
                        </button>
                    );
                })}
            </div>
        </>
    );
}
