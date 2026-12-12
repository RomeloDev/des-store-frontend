import Link from 'next/link'

export default function OrderNotFound() {
  return (
    <section className="max-w-xl rounded-xl border border-[#E2E8F0] bg-white p-6">
      <h1 className="text-2xl font-bold text-[#333333]">Order not found</h1>
      <p className="mt-2 text-sm text-[#64748B]">Check the order reference or return to the Orders list.</p>
      <Link href="/panel/orders" prefetch={false} className="mt-4 inline-block text-sm font-semibold text-[#0033A0] underline-offset-4 hover:underline">Back to Orders</Link>
    </section>
  )
}
