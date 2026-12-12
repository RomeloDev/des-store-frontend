import StorefrontPageHeader from '@/app/(storefront)/_components/StorefrontPageHeader'
import CartView from '@/features/cart/components/CartView'
import StorefrontFooter from '@/features/storefront/components/StorefrontFooter'

export const metadata = { title: 'Shopping Cart | DES Strong Motors' }

export default function CartPage() {
  return (
    <>
      <StorefrontPageHeader />
      <CartView />
      <StorefrontFooter />
    </>
  )
}
