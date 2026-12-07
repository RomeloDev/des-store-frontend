'use client';

import type { Product, StockStatus } from '@/features/products/types';
import { formatPrice, getStockStatus } from '@/features/products/utils';

interface ProductTableProps {
    products: Product[];
    busyId: number | null;
    onAdjustStock: (product: Product, change: number) => void;
    onEdit: (product: Product) => void;
    onDelete: (product: Product) => void;
}

const stockLabels: Record<StockStatus, string> = {
    'in-stock': 'In stock',
    low: 'Low stock',
    out: 'Out of stock',
};

const stockBadgeStyles: Record<StockStatus, string> = {
    'in-stock':
        'bg-emerald-100 text-emerald-800 ring-emerald-600/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/25',
    low: 'bg-amber-100 text-amber-800 ring-amber-600/20 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/25',
    out: 'bg-red-100 text-red-800 ring-red-600/20 dark:bg-red-500/15 dark:text-red-300 dark:ring-red-500/25',
};

const stockDotStyles: Record<StockStatus, string> = {
    'in-stock': 'bg-emerald-500',
    low: 'bg-amber-500',
    out: 'bg-red-500',
};

const rowTintStyles: Record<StockStatus, string> = {
    'in-stock':
        'hover:bg-zinc-50/80 dark:hover:bg-zinc-900/60',
    low: 'bg-amber-50/70 hover:bg-amber-100/70 dark:bg-amber-400/[0.06] dark:hover:bg-amber-400/10',
    out: 'bg-red-50/70 hover:bg-red-100/70 dark:bg-red-400/[0.06] dark:hover:bg-red-400/10',
};

const cardTintStyles: Record<StockStatus, string> = {
    'in-stock': 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950',
    low: 'border-amber-200 bg-amber-50/70 dark:border-amber-500/30 dark:bg-amber-500/[0.06]',
    out: 'border-red-200 bg-red-50/70 dark:border-red-500/30 dark:bg-red-500/[0.06]',
};

const categoryBadgeClasses =
    'inline-flex items-center rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-600/15 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-500/25';

const actionBaseClasses =
    'inline-flex h-7 items-center justify-center rounded-md px-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:pointer-events-none disabled:opacity-40 dark:focus-visible:ring-offset-zinc-950';

const secondaryActionClasses =
    'border border-zinc-200 bg-white text-zinc-600 shadow-sm hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50';

const ghostActionClasses =
    'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50';

const dangerGhostActionClasses =
    'text-zinc-500 hover:bg-red-50 hover:text-red-600 dark:text-zinc-400 dark:hover:bg-red-500/10 dark:hover:text-red-400';

interface ProductActionsProps {
    product: Product;
    isBusy: boolean;
    onAdjustStock: (product: Product, change: number) => void;
    onEdit: (product: Product) => void;
    onDelete: (product: Product) => void;
    fullWidth?: boolean;
}

function ProductActions({ product, isBusy, onAdjustStock, onEdit, onDelete, fullWidth = false }: ProductActionsProps) {
    const widthClasses = fullWidth ? 'w-full' : '';

    return (
        <div
            className={
                fullWidth
                    ? 'grid grid-cols-2 gap-2'
                    : 'flex flex-wrap items-center justify-end gap-1.5'
            }
        >
            <button
                type="button"
                onClick={() => onAdjustStock(product, -1)}
                disabled={isBusy || product.stock === 0}
                aria-label={`Sell one ${product.name}`}
                title={product.stock === 0 ? 'Out of stock' : `Sell one ${product.name}`}
                className={`${actionBaseClasses} ${secondaryActionClasses} ${widthClasses}`}
            >
                Sell 1
            </button>
            <button
                type="button"
                onClick={() => onAdjustStock(product, 10)}
                disabled={isBusy}
                aria-label={`Restock ${product.name} by 10`}
                className={`${actionBaseClasses} ${secondaryActionClasses} ${widthClasses}`}
            >
                Restock +10
            </button>
            <button
                type="button"
                onClick={() => onEdit(product)}
                disabled={isBusy}
                aria-label={`Edit ${product.name}`}
                className={`${actionBaseClasses} ${ghostActionClasses} ${widthClasses}`}
            >
                Edit
            </button>
            <button
                type="button"
                onClick={() => onDelete(product)}
                disabled={isBusy}
                aria-label={`Delete ${product.name}`}
                className={`${actionBaseClasses} ${dangerGhostActionClasses} ${widthClasses}`}
            >
                Delete
            </button>
        </div>
    );
}

function StockBadge({ status }: { status: StockStatus }) {
    return (
        <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${stockBadgeStyles[status]}`}
        >
            <span aria-hidden="true" className={`size-1.5 rounded-full ${stockDotStyles[status]}`} />
            {stockLabels[status]}
        </span>
    );
}

export default function ProductTable(props: ProductTableProps) {
    const { products, busyId, onAdjustStock, onEdit, onDelete } = props;

    if (products.length === 0) {
        return (
            <div className="rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-12 text-center dark:border-zinc-700 dark:bg-zinc-950">
                <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    className="mx-auto mb-3 size-9 text-zinc-400 dark:text-zinc-500"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M20.25 7.5 12 3.75 3.75 7.5m16.5 0-8.25 3.75m8.25-3.75v9L12 20.25m0-9L3.75 7.5m8.25 3.75v9m0-9L3.75 7.5m0 0v9L12 20.25"
                    />
                </svg>
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                    No products yet
                </h3>
                <p className="mx-auto mt-1 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
                    Add your first product and it will show up here with its price and stock.
                </p>
            </div>
        );
    }

    return (
        <>
            <div className="hidden rounded-xl border border-zinc-200 bg-white shadow-sm md:block dark:border-zinc-800 dark:bg-zinc-950">
                <table className="w-full text-left text-sm">
                    <caption className="sr-only">Product inventory</caption>
                    <thead>
                        <tr>
                            <th
                                scope="col"
                                className="sticky top-0 z-10 rounded-tl-xl border-b border-zinc-200 bg-zinc-50/95 px-3 py-2.5 text-xs font-semibold uppercase tracking-wide text-zinc-500 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/95 dark:text-zinc-400"
                            >
                                Name
                            </th>
                            <th
                                scope="col"
                                className="sticky top-0 z-10 border-b border-zinc-200 bg-zinc-50/95 px-3 py-2.5 text-xs font-semibold uppercase tracking-wide text-zinc-500 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/95 dark:text-zinc-400"
                            >
                                Category
                            </th>
                            <th
                                scope="col"
                                className="sticky top-0 z-10 border-b border-zinc-200 bg-zinc-50/95 px-3 py-2.5 text-right text-xs font-semibold uppercase tracking-wide text-zinc-500 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/95 dark:text-zinc-400"
                            >
                                Price
                            </th>
                            <th
                                scope="col"
                                className="sticky top-0 z-10 border-b border-zinc-200 bg-zinc-50/95 px-3 py-2.5 text-right text-xs font-semibold uppercase tracking-wide text-zinc-500 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/95 dark:text-zinc-400"
                            >
                                Stock
                            </th>
                            <th
                                scope="col"
                                className="sticky top-0 z-10 rounded-tr-xl border-b border-zinc-200 bg-zinc-50/95 px-3 py-2.5 text-right text-xs font-semibold uppercase tracking-wide text-zinc-500 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/95 dark:text-zinc-400"
                            >
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
                        {products.map((product) => {
                            const status = getStockStatus(product);
                            const isBusy = product.id === busyId;

                            return (
                                <tr
                                    key={product.id}
                                    aria-busy={isBusy}
                                    className={`transition-colors duration-150 ${rowTintStyles[status]} ${
                                        isBusy ? 'opacity-60' : ''
                                    }`}
                                >
                                    <td className="px-3 py-3 font-medium text-zinc-900 dark:text-zinc-50">
                                        {product.name}
                                    </td>
                                    <td className="px-3 py-3">
                                        <span className={categoryBadgeClasses}>{product.category}</span>
                                    </td>
                                    <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums text-zinc-700 dark:text-zinc-300">
                                        {formatPrice(product.price)}
                                    </td>
                                    <td className="whitespace-nowrap px-3 py-3 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <span className="tabular-nums text-zinc-700 dark:text-zinc-300">
                                                {product.stock}
                                            </span>
                                            <StockBadge status={status} />
                                        </div>
                                    </td>
                                    <td className="px-3 py-3">
                                        <ProductActions
                                            product={product}
                                            isBusy={isBusy}
                                            onAdjustStock={onAdjustStock}
                                            onEdit={onEdit}
                                            onDelete={onDelete}
                                        />
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <ul className="space-y-3 md:hidden">
                {products.map((product) => {
                    const status = getStockStatus(product);
                    const isBusy = product.id === busyId;

                    return (
                        <li
                            key={product.id}
                            aria-busy={isBusy}
                            className={`rounded-xl border p-4 shadow-sm transition-colors duration-150 ${cardTintStyles[status]} ${
                                isBusy ? 'opacity-60' : ''
                            }`}
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <h3 className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                                        {product.name}
                                    </h3>
                                    <span className={`${categoryBadgeClasses} mt-1.5`}>
                                        {product.category}
                                    </span>
                                </div>
                                <div className="flex shrink-0 flex-col items-end gap-1.5">
                                    <span className="text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
                                        {formatPrice(product.price)}
                                    </span>
                                    <StockBadge status={status} />
                                </div>
                            </div>

                            <div className="mt-3 flex items-center justify-between border-t border-zinc-200/70 pt-3 dark:border-zinc-700/70">
                                <span className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                                    Stock on hand
                                </span>
                                <span className="text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
                                    {product.stock}
                                </span>
                            </div>

                            <div className="mt-3">
                                <ProductActions
                                    product={product}
                                    isBusy={isBusy}
                                    onAdjustStock={onAdjustStock}
                                    onEdit={onEdit}
                                    onDelete={onDelete}
                                    fullWidth
                                />
                            </div>
                        </li>
                    );
                })}
            </ul>
        </>
    );
}
