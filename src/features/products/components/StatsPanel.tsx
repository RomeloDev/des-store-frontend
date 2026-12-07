import type { InventoryStats } from '@/features/products/types';
import { formatPrice } from '@/features/products/utils';

interface StatsPanelProps {
    stats: InventoryStats;
}

const tileBase =
    'flex h-full flex-col justify-between rounded-xl border p-4 shadow-sm transition-colors duration-150';
const iconBase =
    'flex size-9 shrink-0 items-center justify-center rounded-lg';

export default function StatsPanel({ stats }: StatsPanelProps) {
    const hasLowStock = stats.lowStockCount > 0;
    const hasOutOfStock = stats.outOfStockCount > 0;

    return (
        <section aria-label="Inventory summary" className="mt-5">
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div
                    className={`${tileBase} border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950`}
                >
                    <dt className="flex items-start justify-between gap-2 text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                        <span>Products</span>
                        <span
                            aria-hidden="true"
                            className={`${iconBase} bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400`}
                        >
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                className="size-4"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M20.25 7.5 12 3.75 3.75 7.5m16.5 0-8.25 3.75m8.25-3.75v9L12 20.25m0-9L3.75 7.5m8.25 3.75v9m0-9L3.75 7.5m0 0v9L12 20.25"
                                />
                            </svg>
                        </span>
                    </dt>
                    <dd className="mt-2">
                        <span className="block text-2xl font-semibold tracking-tight tabular-nums text-zinc-900 dark:text-zinc-50">
                            {stats.totalProducts}
                        </span>
                    </dd>
                </div>

                <div
                    className={`${tileBase} border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950`}
                >
                    <dt className="flex items-start justify-between gap-2 text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                        <span>Inventory value</span>
                        <span
                            aria-hidden="true"
                            className={`${iconBase} bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400`}
                        >
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                className="size-4"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M12 6v12m-3-9.75A2.25 2.25 0 0 1 11.25 6h1.5A2.25 2.25 0 0 1 15 8.25v.75a2.25 2.25 0 0 1-2.25 2.25h-1.5A2.25 2.25 0 0 0 9 13.5v.75A2.25 2.25 0 0 0 11.25 16.5h1.5A2.25 2.25 0 0 0 15 14.25"
                                />
                            </svg>
                        </span>
                    </dt>
                    <dd className="mt-2">
                        <span className="block text-2xl font-semibold tracking-tight tabular-nums text-zinc-900 dark:text-zinc-50">
                            {formatPrice(stats.inventoryValue)}
                        </span>
                    </dd>
                </div>

                <div
                    className={`${tileBase} ${
                        hasLowStock
                            ? 'border-amber-300 bg-amber-50/80 ring-1 ring-amber-200 dark:border-amber-500/40 dark:bg-amber-500/10 dark:ring-amber-500/20'
                            : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950'
                    }`}
                >
                    <dt
                        className={`flex items-start justify-between gap-2 text-xs font-semibold uppercase tracking-wide ${
                            hasLowStock
                                ? 'text-amber-800 dark:text-amber-300'
                                : 'text-zinc-500 dark:text-zinc-400'
                        }`}
                    >
                        <span>Low stock</span>
                        <span
                            aria-hidden="true"
                            className={`${iconBase} ${
                                hasLowStock
                                    ? 'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400'
                                    : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'
                            }`}
                        >
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                className="size-4"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z"
                                />
                            </svg>
                        </span>
                    </dt>
                    <dd className="mt-2">
                        <span
                            className={`block text-2xl font-semibold tracking-tight tabular-nums ${
                                hasLowStock
                                    ? 'text-amber-700 dark:text-amber-300'
                                    : 'text-zinc-900 dark:text-zinc-50'
                            }`}
                        >
                            {stats.lowStockCount}
                        </span>
                        {hasLowStock && (
                            <span className="mt-1 block text-xs font-medium text-amber-700 dark:text-amber-400">
                                Needs restocking
                            </span>
                        )}
                    </dd>
                </div>

                <div
                    className={`${tileBase} ${
                        hasOutOfStock
                            ? 'border-red-300 bg-red-50/80 ring-1 ring-red-200 dark:border-red-500/40 dark:bg-red-500/10 dark:ring-red-500/20'
                            : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950'
                    }`}
                >
                    <dt
                        className={`flex items-start justify-between gap-2 text-xs font-semibold uppercase tracking-wide ${
                            hasOutOfStock
                                ? 'text-red-800 dark:text-red-300'
                                : 'text-zinc-500 dark:text-zinc-400'
                        }`}
                    >
                        <span>Out of stock</span>
                        <span
                            aria-hidden="true"
                            className={`${iconBase} ${
                                hasOutOfStock
                                    ? 'bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400'
                                    : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'
                            }`}
                        >
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                className="size-4"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                                />
                            </svg>
                        </span>
                    </dt>
                    <dd className="mt-2">
                        <span
                            className={`block text-2xl font-semibold tracking-tight tabular-nums ${
                                hasOutOfStock
                                    ? 'text-red-700 dark:text-red-300'
                                    : 'text-zinc-900 dark:text-zinc-50'
                            }`}
                        >
                            {stats.outOfStockCount}
                        </span>
                        {hasOutOfStock && (
                            <span className="mt-1 block text-xs font-medium text-red-700 dark:text-red-400">
                                Restock required
                            </span>
                        )}
                    </dd>
                </div>
            </dl>
        </section>
    );
}
