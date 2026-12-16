import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { test } from 'node:test'

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'next/headers') return nextResolve('next/headers.js', context)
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
const { POST } = await import('../src/app/api/storefront/products/[slug]/reviews/route.ts')
const { POST: postInquiryRoute } = await import('../src/app/api/storefront/inquiries/route.ts')

process.env.STOREFRONT_API_URL = 'http://storefront.test'

test('inquiry draft proxy preserves the validated payload and protects the mutation', async (t) => {
  const { POST: generateDraft } = await import('../src/app/api/panel/inquiries/[inquiry]/draft/route.ts')
  const draft = { inquiry_id: 21, summary: 'A shopper asks about stock.', draft_reply: 'We can check.', staff_notes: [] }
  const fake = t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(new URL(url).pathname, '/api/v1/panel/inquiries/21/draft')
    assert.equal(options.method, 'POST')
    assert.equal(options.body, undefined)
    assert.equal(options.headers.get('x-xsrf-token'), 'fixture-token')
    assert.equal(options.headers.get('cookie'), 'session=fixture')
    return Response.json({ data: { ...draft, extra: 'ignored' } })
  })
  const request = (origin) => new Request('http://panel.test/api/panel/inquiries/21/draft', {
    method: 'POST', headers: { origin, cookie: 'session=fixture', 'x-xsrf-token': 'fixture-token' },
  })
  const context = { params: Promise.resolve({ inquiry: '21' }) }
  assert.equal((await generateDraft(request('http://other.test'), context)).status, 403)
  const response = await generateDraft(request('http://panel.test'), context)
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('cache-control'), 'private, no-store')
  assert.deepEqual(await response.json(), { data: draft })

  fake.mock.mockImplementationOnce(async () => Response.json({ data: { ...draft, inquiry_id: 22 } }))
  assert.equal((await generateDraft(request('http://panel.test'), context)).status, 502)
  fake.mock.mockImplementationOnce(async () => new Response(null, { status: 429, headers: { 'Retry-After': '30' } }))
  const limited = await generateDraft(request('http://panel.test'), context)
  assert.equal(limited.status, 429)
  assert.equal(limited.headers.get('retry-after'), '30')
  assert.equal(fake.mock.callCount(), 3)
})

test('staff inventory validates stock rows and preserves the selected branch in page URLs', async () => {
  const { isPanelInventoryPage, panelInventoryHref, parseInventoryQueryNumber } =
    await import('../src/features/panel/inventory.ts')

  const branch = parseInventoryQueryNumber('8')
  assert.equal(panelInventoryHref(2, branch), '/panel/inventory?branch_id=8&page=2')
  assert.equal(panelInventoryHref(1, branch), '/panel/inventory?branch_id=8')
  assert.equal(panelInventoryHref(), '/panel/inventory')
  for (const invalid of ['', '0', '-1', '3.5', '9007199254740992', ['8']]) {
    assert.equal(parseInventoryQueryNumber(invalid), undefined)
  }

  const row = { id: 1, branch_id: 8, branch_name: 'Cebu', product_id: 2, product_name: 'Air conditioner', quantity: 0 }
  const page = { data: [row], current_page: 1, last_page: 1, from: 1, to: 1, total: 1 }
  assert.equal(isPanelInventoryPage(page), true)
  assert.equal(isPanelInventoryPage({ ...page, data: [{ ...row, branch_name: undefined }] }), false)
  assert.equal(isPanelInventoryPage({ ...page, data: [{ ...row, quantity: -1 }] }), false)
})

test('panel navigation shows only the sections listed in the account permissions', async () => {
  const { visiblePanelSections } = await import('../src/features/panel/navigation.ts')
  const paths = (permissions) => visiblePanelSections(permissions).map((section) => section.path)

  assert.deepEqual(paths(['orders.view', 'orders.update', 'inventory.manage']), ['orders', 'inventory'])
  assert.deepEqual(paths(['cms.slides.view', 'cms.slides.publish']), ['cms/slides'])
  assert.deepEqual(paths(['inquiries.view']), ['inquiries'])
  assert.deepEqual(paths(['orders.view', 'inventory.manage', 'cms.slides.view', 'users.manage']), [
    'orders', 'inventory', 'cms/slides', 'admin/users',
  ])
  assert.deepEqual(paths(['orders.update', 'unknown.permission']), [])
})

test('panel inquiries accept the Laravel paginator and optional customer details', async () => {
  const { isPanelInquiriesPage, panelInquiriesHref } = await import('../src/features/panel/inquiries.ts')
  const row = { id: 21, product_name: 'Test Motorcycle', product_slug: 'test-motorcycle', customer_name: 'Test Shopper',
    customer_email: null, customer_phone: '09000000000', message: null, status: 'new', created_at: '2026-01-01 12:00:00' }
  const page = { data: [row], current_page: 2, last_page: 2, from: 21, to: 21, total: 21 }

  assert.equal(panelInquiriesHref(), '/panel/inquiries')
  assert.equal(panelInquiriesHref(2), '/panel/inquiries?page=2')
  assert.equal(isPanelInquiriesPage(page), true)
  assert.equal(isPanelInquiriesPage({ ...page, data: [{ ...row, status: undefined }] }), false)
  assert.equal(isPanelInquiriesPage({ ...page, last_page: 0 }), false)
})

test('inquiry actions match the allowed status transitions', async () => {
  const { inquiryStatusTargets } = await import('../src/features/panel/inquiries.ts')

  assert.deepEqual(inquiryStatusTargets('new'), ['contacted', 'closed'])
  assert.deepEqual(inquiryStatusTargets('contacted'), ['closed'])
  assert.deepEqual(inquiryStatusTargets('closed'), [])
  assert.deepEqual(inquiryStatusTargets('unknown'), [])
})

test('panel orders use safe page numbers and render Laravel UTC timestamps in Manila time', async () => {
  const { parseOrderPage, panelOrdersHref, formatPanelOrderDate, isPanelOrdersPage } =
    await import('../src/features/panel/orders.ts')

  for (const value of [undefined, '0', '-1', '2.5', '2e1', ['2', '3'], '9007199254740992']) {
    assert.equal(parseOrderPage(value), 1)
  }
  assert.equal(panelOrdersHref(parseOrderPage('2')), '/panel/orders?page=2')
  assert.equal(panelOrdersHref(1), '/panel/orders')
  const placed = formatPanelOrderDate('2026-01-01 20:15:00')
  assert.equal(placed.dateTime, '2026-01-01T20:15:00.000Z')
  assert.match(placed.label, /Jan 2, 2026/)
  assert.equal(isPanelOrdersPage({ data: [], current_page: 1, last_page: 1, total: 0, from: null, to: null }), true)
  assert.equal(isPanelOrdersPage({ data: [], current_page: 1, last_page: 0, total: 0, from: null, to: null }), false)
})

test('panel order details keep the originating page and accept saved numeric line prices', async () => {
  const { panelOrderDetailHref, isPanelOrderReference, isPanelOrderDetail } =
    await import('../src/features/panel/orders.ts')
  const reference = '01K00000000000000000000000'
  const line = { name: 'Appliance', quantity: 2, unit_price_centavos: 62500, subtotal_centavos: 125000 }
  const detail = {
    reference, branch_name: 'Cebu', status: 'pending',
    customer_name: 'Test Shopper', phone: '09000000000', delivery_address: 'Fixture address', items: [line],
  }

  assert.equal(isPanelOrderReference(reference), true)
  assert.equal(isPanelOrderReference('../orders'), false)
  assert.equal(panelOrderDetailHref(reference, 1), `/panel/orders/${reference}`)
  assert.equal(panelOrderDetailHref(reference, 2), `/panel/orders/${reference}?page=2`)
  assert.equal(isPanelOrderDetail(detail), true)
  assert.equal(isPanelOrderDetail({ ...detail, items: [{ ...line, unit_price_centavos: '62500' }] }), false)
})

test('panel order status is validated and preserved in list, API, and detail links', async () => {
  const { parseOrderStatus, panelOrdersHref, panelOrdersApiPath, panelOrderDetailHref, panelOrdersPageStatus } =
    await import('../src/features/panel/orders.ts')
  const reference = '01K00000000000000000000000'

  assert.equal(parseOrderStatus('canceled'), 'canceled')
  for (const value of [undefined, '', 'cancelled', 'unexpected', ['pending', 'fulfilled']]) {
    assert.equal(parseOrderStatus(value), undefined)
  }
  assert.equal(panelOrdersHref(1, 'fulfilled'), '/panel/orders?status=fulfilled')
  assert.equal(panelOrdersHref(2, 'pending'), '/panel/orders?page=2&status=pending')
  assert.equal(panelOrdersApiPath(2, 'pending'), '/api/v1/panel/orders?page=2&status=pending')
  assert.equal(panelOrderDetailHref(reference, 2, 'pending'), `/panel/orders/${reference}?page=2&status=pending`)
  assert.equal(panelOrdersPageStatus({ first_page_url: 'http://laravel.test/api/v1/panel/orders?status=canceled&page=1' }), 'canceled')
})

test('review submissions forward Laravel success, validation, and rate-limit responses', async (t) => {
  const payload = { rating: 5, content: 'Easy to set up.', reviewer_name: null, reviewer_email: 'reviewer@example.test' }
  const validation = { message: 'Check the review fields.', errors: { reviewer_email: ['Enter a valid email address.'] } }
  const context = { params: Promise.resolve({ slug: 'sharp-demo' }) }
  let status = 201
  const upstream = t.mock.method(globalThis, 'fetch', (url, options) => {
    assert.equal(url, 'http://storefront.test/products/sharp-demo/reviews')
    assert.equal(options.method, 'POST')
    assert.equal(options.headers.Accept, 'application/json')
    assert.deepEqual(JSON.parse(options.body), payload)
    return Response.json(status === 422 ? validation : { data: { id: 1 } }, {
      status,
      headers: status === 429 ? { 'Retry-After': '42' } : undefined,
    })
  })
  const request = () => new Request('http://next.test/api/storefront/products/sharp-demo/reviews', {
    method: 'POST',
    body: JSON.stringify(payload),
  })

  const created = await POST(request(), context)
  assert.equal(created.status, 201)
  assert.deepEqual(await created.json(), { data: { id: 1 } })

  status = 422
  const invalid = await POST(request(), context)
  assert.equal(invalid.status, 422)
  assert.deepEqual(await invalid.json(), validation)

  status = 429
  const limited = await POST(request(), context)
  assert.equal(limited.status, 429)
  assert.equal(limited.headers.get('retry-after'), '42')

  status = 500
  const failed = await POST(request(), context)
  assert.equal(failed.status, 502)
  assert.deepEqual(await failed.json(), { message: 'Could not submit the review. Please try again.' })

  const badJson = new Request('http://next.test/api/storefront/products/sharp-demo/reviews', {
    method: 'POST',
    body: 'not JSON',
  })
  assert.equal((await POST(badJson, context)).status, 400)
  assert.equal(upstream.mock.callCount(), 4)
})

test('review submission logs use safe error categories and return the generic 502', async (t) => {
  const log = t.mock.method(console, 'error', () => {})
  const context = { params: Promise.resolve({ slug: 'sharp-demo' }) }
  let invalidJson = false
  t.mock.method(globalThis, 'fetch', () => {
    if (invalidJson) return new Response('Private review content', { status: 201 })
    throw new TypeError('Could not deliver to reviewer@example.test')
  })

  for (const reason of ['upstream_request_failed', 'invalid_upstream_json']) {
    const request = new Request('http://next.test/api/storefront/products/sharp-demo/reviews', {
      method: 'POST',
      body: JSON.stringify({ content: 'Private review content', reviewer_name: 'Private name' }),
    })
    const response = await POST(request, context)
    assert.equal(response.status, 502)
    assert.deepEqual(await response.json(), { message: 'Could not submit the review. Please try again.' })
    assert.deepEqual(log.mock.calls.at(-1).arguments, ['[storefront] Review submission failed', { reason }])
    invalidJson = true
  }

  assert.equal(log.mock.callCount(), 2)
})

test('inquiry submissions forward Laravel success, validation, and rate-limit responses', async (t) => {
  const payload = {
    product_slug: 'honda-ww160st',
    customer_name: 'Test Rider',
    customer_email: 'rider@example.test',
    customer_phone: null,
  }
  const validation = {
    message: 'The given data was invalid.',
    errors: { customer_email: ['Enter a valid email address.'] },
  }
  let status = 201
  const upstream = t.mock.method(globalThis, 'fetch', (url, options) => {
    assert.equal(url, 'http://storefront.test/inquiries')
    assert.equal(options.method, 'POST')
    assert.equal(options.headers.Accept, 'application/json')
    assert.deepEqual(JSON.parse(options.body), payload)
    return Response.json(status === 422 ? validation : { data: { id: 7 } }, {
      status,
      headers: status === 429 ? { 'Retry-After': '30' } : undefined,
    })
  })
  const request = () => new Request('http://next.test/api/storefront/inquiries', {
    method: 'POST',
    body: JSON.stringify(payload),
  })

  const created = await postInquiryRoute(request())
  assert.equal(created.status, 201)
  assert.deepEqual(await created.json(), { data: { id: 7 } })

  status = 422
  const invalid = await postInquiryRoute(request())
  assert.equal(invalid.status, 422)
  assert.deepEqual(await invalid.json(), validation)

  status = 404
  const missing = await postInquiryRoute(request())
  assert.equal(missing.status, 404)

  status = 429
  const limited = await postInquiryRoute(request())
  assert.equal(limited.status, 429)
  assert.equal(limited.headers.get('retry-after'), '30')

  status = 500
  const failed = await postInquiryRoute(request())
  assert.equal(failed.status, 502)
  assert.deepEqual(await failed.json(), { message: 'Could not send your inquiry. Please try again.' })

  const badJson = new Request('http://next.test/api/storefront/inquiries', {
    method: 'POST',
    body: 'not JSON',
  })
  assert.equal((await postInquiryRoute(badJson)).status, 400)
  assert.equal(upstream.mock.callCount(), 5)
})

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
