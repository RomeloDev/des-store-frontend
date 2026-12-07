import { Suspense } from 'react'
import { getProducts } from '@/features/products/api'
import ProductManager from '@/features/products/components/ProductManager'

async function ProductsLoader() {
  const products = await getProducts()
  return <ProductManager initialProducts={products} />
}

export default function Home() {
  return (
    <Suspense fallback={<p className="p-6">Loading products...</p>}>
      <ProductsLoader />
    </Suspense>
  )
}