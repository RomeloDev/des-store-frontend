'use client';

import { useId, useState, type FormEvent } from 'react';
import { categories, type Category, type ProductInput } from '@/features/products/types';

interface ProductFormProps {
    initialValues?: ProductInput;
    submitLabel: string;
    isSubmitting: boolean;
    onSubmit: (values: ProductInput) => Promise<boolean>;
    onCancel?: () => void;
}

// Text inputs keep their value as a string so they can be cleared while typing.
interface FormValues {
    name: string;
    price: string;
    stock: string;
    category: Category;
}

function getInitialValues(values?: ProductInput): FormValues {
    return {
        name: values?.name ?? '',
        price: values ? String(values.price) : '',
        stock: values ? String(values.stock) : '',
        category: values?.category ?? categories[0],
    };
}

const labelClasses =
    'mb-1 block text-xs font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400';

const inputClasses =
    'block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm outline-none transition-colors duration-150 placeholder:text-zinc-400 hover:border-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 disabled:cursor-not-allowed disabled:bg-zinc-100 disabled:text-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:hover:border-zinc-600 dark:disabled:bg-zinc-800';

const primaryButtonClasses =
    'inline-flex w-full items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:cursor-not-allowed disabled:bg-indigo-400 disabled:hover:bg-indigo-400 sm:w-auto dark:focus-visible:ring-offset-zinc-950 dark:disabled:bg-indigo-500/50';

const secondaryButtonClasses =
    'inline-flex w-full items-center justify-center rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 shadow-sm transition-colors duration-150 hover:bg-zinc-50 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white sm:w-auto dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800 dark:hover:text-zinc-50 dark:focus-visible:ring-offset-zinc-950';

export default function ProductForm({ initialValues, submitLabel, isSubmitting, onSubmit, onCancel }: ProductFormProps) {
    const [values, setValues] = useState<FormValues>(() => getInitialValues(initialValues));

    // useId keeps Add and Edit forms from sharing duplicate input ids.
    const fieldId = useId();
    const nameId = `${fieldId}-name`;
    const priceId = `${fieldId}-price`;
    const stockId = `${fieldId}-stock`;
    const stockHelpId = `${fieldId}-stock-help`;
    const categoryId = `${fieldId}-category`;

    function updateField<K extends keyof FormValues>(field: K, value: FormValues[K]) {
        setValues((current) => ({ ...current, [field]: value }));
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        // Convert the text state back to real numbers for the parent.
        const submitted: ProductInput = {
            name: values.name.trim(),
            price: Number(values.price),
            stock: Number(values.stock),
            category: values.category,
        };

        const result = await onSubmit(submitted);

        // Only clear the form after a successful "add" (no starting values).
        if (result === true && !initialValues) {
            setValues(getInitialValues());
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            aria-busy={isSubmitting}
            className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 shadow-sm sm:p-5 dark:border-zinc-800 dark:bg-zinc-900/40"
        >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                    <label htmlFor={nameId} className={labelClasses}>
                        Product name
                    </label>
                    <input
                        id={nameId}
                        name="name"
                        type="text"
                        required
                        autoComplete="off"
                        placeholder="e.g. Wireless Headphones"
                        value={values.name}
                        onChange={(event) => updateField('name', event.target.value)}
                        disabled={isSubmitting}
                        className={inputClasses}
                    />
                </div>

                <div>
                    <label htmlFor={priceId} className={labelClasses}>
                        Price (₱)
                    </label>
                    <div className="relative">
                        <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-sm text-zinc-500 dark:text-zinc-400"
                        >
                            ₱
                        </span>
                        <input
                            id={priceId}
                            name="price"
                            type="number"
                            min="0"
                            step="0.01"
                            inputMode="decimal"
                            placeholder="0.00"
                            value={values.price}
                            onChange={(event) => updateField('price', event.target.value)}
                            disabled={isSubmitting}
                            className={`${inputClasses} pl-7`}
                        />
                    </div>
                </div>

                <div>
                    <label htmlFor={stockId} className={labelClasses}>
                        Stock
                    </label>
                    <input
                        id={stockId}
                        name="stock"
                        type="number"
                        min="0"
                        step="1"
                        inputMode="numeric"
                        placeholder="0"
                        aria-describedby={stockHelpId}
                        value={values.stock}
                        onChange={(event) => updateField('stock', event.target.value)}
                        disabled={isSubmitting}
                        className={inputClasses}
                    />
                    <p id={stockHelpId} className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                        Whole units available in inventory.
                    </p>
                </div>

                <div className="sm:col-span-2">
                    <label htmlFor={categoryId} className={labelClasses}>
                        Category
                    </label>
                    <select
                        id={categoryId}
                        name="category"
                        value={values.category}
                        onChange={(event) => updateField('category', event.target.value as Category)}
                        disabled={isSubmitting}
                        className={inputClasses}
                    >
                        {categories.map((category) => (
                            <option key={category} value={category}>
                                {category}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="mt-5 flex flex-col-reverse gap-2 border-t border-zinc-200 pt-4 sm:flex-row sm:justify-end dark:border-zinc-800">
                {onCancel && (
                    <button type="button" onClick={onCancel} className={secondaryButtonClasses}>
                        Cancel
                    </button>
                )}
                <button type="submit" disabled={isSubmitting} className={primaryButtonClasses}>
                    {isSubmitting ? 'Saving...' : submitLabel}
                </button>
            </div>
        </form>
    );
}
