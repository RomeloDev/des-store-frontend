import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { test } from 'node:test'

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('@/')) {
      return nextResolve(new URL(`../src/${specifier.slice(2)}.ts`, import.meta.url).href, context)
    }
    return nextResolve(specifier, context)
  },
})

const { getProductAction } = await import('../src/features/storefront/utils.ts')
const { getCategoryProductSections, getPaginatedProductsByCategory, getProductBySlug } = await import('../src/features/storefront/api.ts')
const { fetchCategoryProductPage } = await import('../src/features/storefront/hooks/useCategoryPagination.ts')
const { GET } = await import('../src/app/api/storefront/categories/[slug]/products/route.ts')

process.env.STOREFRONT_API_URL = 'http://storefront.test'

test('vehicles allow inquiries with zero stock or unknown availability', () => {
  for (const kind of ['motorcycle', 'bajaj', 'e_bike']) {
    for (const stock of [0, null, 24]) {
      assert.equal(getProductAction(kind, stock).type, 'inquiry')
    }
  }
})

test('appliance purchase availability follows the selected branch', () => {
  assert.equal(getProductAction('appliance', 0).type, 'sold-out')
  assert.equal(getProductAction('appliance', 24).type, 'checkout')
  assert.equal(getProductAction('appliance', null).label, 'Check branch availability')
})

test('a parent category shows its own products alongside its child sections', async (t) => {
  const pages = {
    '/categories/air-conditioning/products?page=1&direct=1': ['aircon-overview'],
    '/categories/window-type/products?page=1': ['window-ac'],
  }
  t.mock.method(globalThis, 'fetch', (url) => {
    const { pathname, search } = new URL(url)
    const slugs = pages[pathname + search]
    assert.ok(slugs, url)
    return Response.json({ data: slugs.map((slug) => ({ products: { slug } })), meta: { total: slugs.length } })
  })

  const category = {
    name: 'Air Conditioning',
    slug: 'air-conditioning',
    children: [{ name: 'Window Type', slug: 'window-type' }],
  }
  const sections = await getCategoryProductSections(category)
  assert.deepEqual(
    sections.map(({ direct, initialPageData }) => [direct, initialPageData.data[0].products.slug]),
    [[true, 'aircon-overview'], [false, 'window-ac']],
  )

  pages['/categories/air-conditioning/products?page=1&direct=1'] = []
  assert.deepEqual((await getCategoryProductSections(category)).map(({ slug }) => slug), ['window-type'])
  pages['/categories/window-type/products?page=1'] = []
  assert.equal((await getCategoryProductSections({ ...category.children[0], children: [] })).length, 1)
})

test('pagination preserves upstream 404 and uses 502 for upstream failures', async (t) => {
  let upstreamStatus = 404
  t.mock.method(globalThis, 'fetch', () => new Response(null, { status: upstreamStatus }))
  const request = new Request('http://next.test/api/storefront/categories/missing/products')
  const context = { params: Promise.resolve({ slug: 'missing' }) }

  const missing = await GET(request, context)
  assert.equal(missing.status, 404)
  assert.deepEqual(await missing.json(), { error: 'Category not found' })
  upstreamStatus = 500
  assert.equal((await GET(request, context)).status, 502)
})

test('pagination forwards direct-only scope on later pages', async (t) => {
  t.mock.method(globalThis, 'fetch', (url) => {
    assert.equal(url, 'http://storefront.test/categories/air-conditioning/products?page=2&direct=1')
    return Response.json({ data: [], meta: { current_page: 2 } })
  })
  const path = '/api/storefront/categories/air-conditioning/products?page=2&direct=1'
  const response = await GET(new Request(`http://next.test${path}`), {
    params: Promise.resolve({ slug: 'air-conditioning' }),
  })
  assert.equal(response.status, 200)
  assert.equal((await response.json()).meta.current_page, 2)
})

test('the catalog and gallery use public image URLs and preserve absolute URLs', async (t) => {
  const originalOrigin = process.env.NEXT_PUBLIC_STOREFRONT_ORIGIN
  t.after(() => {
    if (originalOrigin === undefined) delete process.env.NEXT_PUBLIC_STOREFRONT_ORIGIN
    else process.env.NEXT_PUBLIC_STOREFRONT_ORIGIN = originalOrigin
  })
  const cover = { path: '/storage/cover.jpg', alt_text: null }
  const external = { path: 'https://cdn.example.com/side.jpg', alt_text: 'Side' }
  t.mock.method(globalThis, 'fetch', (url) => {
    if (url.endsWith('/products/demo')) return Response.json({ data: { images: [cover, external] } })
    return Response.json({ data: [{ image: cover }, { image: null }] })
  })

  process.env.NEXT_PUBLIC_STOREFRONT_ORIGIN = 'https://images.example.com'
  const detail = await getProductBySlug('demo')
  assert.deepEqual(detail.images, [{ ...cover, path: 'https://images.example.com/storage/cover.jpg' }, external])

  delete process.env.NEXT_PUBLIC_STOREFRONT_ORIGIN
  const cards = await getPaginatedProductsByCategory('demo')
  assert.deepEqual(cards.data, [{ image: { ...cover, path: 'http://storefront.test/storage/cover.jpg' } }, { image: null }])
})

test('client pagination preserves direct scope and reports a failed request', async (t) => {
  let result = Response.json({ data: [], meta: { current_page: 2 } })
  t.mock.method(globalThis, 'fetch', (url) => {
    assert.equal(url, '/api/storefront/categories/air-conditioning/products?page=2&direct=1')
    return result
  })
  assert.equal((await fetchCategoryProductPage('air-conditioning', 2, true)).meta.current_page, 2)
  result = new Response(null, { status: 502 })
  await assert.rejects(fetchCategoryProductPage('air-conditioning', 2, true), /Could not load products/)
})
