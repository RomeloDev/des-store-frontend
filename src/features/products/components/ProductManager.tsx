'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createProduct, updateProduct, deleteProduct } from '@/features/products/api'
import { adjustStock, filterProducts, getStats, validateProduct } from '@/features/products/utils'
import { categories } from '@/features/products/types'
import type { CategoryFilter, Product, ProductInput } from '@/features/products/types'
import FilterBar from '@/features/products/components/FilterBar'
import ProductForm from '@/features/products/components/ProductForm'
import ProductTable from '@/features/products/components/ProductTable'
import StatsPanel from '@/features/products/components/StatsPanel';
import Modal from '@/components/ui/Modal'

interface ProductManagerProps {
  initialProducts: Product[];
}

export default function ProductManager({ initialProducts }: ProductManagerProps) {
  const router = useRouter()
  const [category, setCategory] = useState<CategoryFilter>('all')
  const [search, setSearch] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [busyId, setBusyId] = useState<number | null>(null)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [addError, setAddError] = useState<string | null>(null)
  const [editError, setEditError] = useState<string | null>(null)
  const formSession = useRef(0)

  const visibleProducts = filterProducts(initialProducts, category, search)
  const stats = getStats(initialProducts)

  async function run(
    action: () => Promise<unknown>,
    setActionError = setError,
  ): Promise<boolean> {
    setActionError(null)
    try {
      await action()
      router.refresh()
      return true
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Something went wrong')
      return false
    }
  }

  async function handleCreate(values: ProductInput): Promise<boolean> {
    const validation = validateProduct(values, initialProducts);
    if (validation !== null) {
      setAddError(validation)
      return false
    }
    const session = formSession.current
    setIsSaving(true)
    const ok = await run(() => createProduct(values), (message) => {
      if (session === formSession.current) setAddError(message)
    })
    setIsSaving(false)
    return ok && session === formSession.current
  }

  async function handleAdjustStock(product: Product, change: number) {
    setBusyId(product.id)
    await run(() => updateProduct(product.id, { stock: adjustStock(product, change) }))
    setBusyId(null)
  }

  async function handleSaveEdit(values: ProductInput): Promise<boolean> {
    if (!editingProduct) return false
    const validation = validateProduct(values, initialProducts, editingProduct.id)
    if (validation !== null) {
      setEditError(validation)
      return false
    }
    const session = formSession.current
    setIsSaving(true)
    const ok = await run(() => updateProduct(editingProduct.id, values), (message) => {
      if (session === formSession.current) setEditError(message)
    })
    setIsSaving(false)
    if (session !== formSession.current) return false
    if (ok) setEditingProduct(null)
    return ok
  }

  async function handleDelete(product: Product) {
    if (!window.confirm(`Delete '${product.name}'?`)) return
    setBusyId(product.id)
    const ok = await run(() => deleteProduct(product.id))
    setBusyId(null)
    if (ok && editingProduct?.id === product.id) setEditingProduct(null)
  }

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
      <header className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
            StockRoom
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Manage your inventory at a glance.
          </p>
        </div>
      </header>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
        >
          {error}
        </p>
      )}

      <StatsPanel stats={stats} />

      <section
        aria-label="Product toolbar"
        className="mt-5 rounded-xl border border-zinc-200 bg-white p-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
      >
        <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center">
          <FilterBar
            category={category}
            categories={categories}
            search={search}
            onCategoryChange={setCategory}
            onSearchChange={setSearch}
          />

          <Modal
            title="Add product"
            triggerLabel="Add product"
            error={addError}
            onClose={() => {
              formSession.current += 1
              setAddError(null)
            }}
          >
            {(close) => (
              <ProductForm
                submitLabel="Add product"
                isSubmitting={isSaving}
                onSubmit={async (values) => {
                  const saved = await handleCreate(values)
                  if (saved) close()
                  return saved
                }}
                onCancel={close}
              />
            )}
          </Modal>
        </div>
      </section>

      <div className="mt-5">
        <ProductTable
          products={visibleProducts}
          busyId={busyId}
          onAdjustStock={handleAdjustStock}
          onEdit={(product) => {
            formSession.current += 1
            setEditError(null)
            setEditingProduct(product)
          }}
          onDelete={handleDelete}
        />
      </div>

      {editingProduct && (
        <Modal
          title="Edit product"
          error={editError}
          onClose={() => {
            formSession.current += 1
            setEditingProduct(null)
            setEditError(null)
          }}
        >
          {(close) => (
            <ProductForm
              key={editingProduct.id}
              initialValues={{
                name: editingProduct.name,
                price: editingProduct.price,
                stock: editingProduct.stock,
                category: editingProduct.category,
              }}
              submitLabel="Save changes"
              isSubmitting={isSaving}
              onSubmit={handleSaveEdit}
              onCancel={close}
            />
          )}
        </Modal>
      )}
    </main>
  )
}
