import StorefrontPageHeader from '@/app/(storefront)/_components/StorefrontPageHeader'
import CheckoutView from '@/features/cart/components/CheckoutView'
import StorefrontFooter from '@/features/storefront/components/StorefrontFooter'

export const metadata = { title: 'Guest Checkout | DES Strong Motors' }

export default function CheckoutPage() {
  return (
    <>
      <StorefrontPageHeader />
      <CheckoutView />
      <StorefrontFooter />
    </>
  )
}
