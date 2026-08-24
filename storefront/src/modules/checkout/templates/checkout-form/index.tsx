import { listCartShippingMethods } from "@lib/data/fulfillment"
import { listCartPaymentMethods } from "@lib/data/payment"
import { HttpTypes } from "@medusajs/types"
import Addresses from "@modules/checkout/components/addresses"
import Payment from "@modules/checkout/components/payment"
import Review from "@modules/checkout/components/review"
import Shipping from "@modules/checkout/components/shipping"
import { Text } from "@modules/common/components/ui"
import { getTranslations } from "next-intl/server"

export default async function CheckoutForm({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}) {
  const t = await getTranslations("checkout.errors")

  if (!cart) {
    return null
  }

  const shippingMethods = await listCartShippingMethods(cart.id)
  const paymentMethods = await listCartPaymentMethods(cart.region?.id ?? "")

  if (!shippingMethods?.length && !paymentMethods?.length) {
    return (
      <div className="w-full p-8 border border-ui-border-base rounded-rounded bg-ui-bg-subtle">
        <Text className="text-ui-fg-base txt-medium">{t("noMethods")}</Text>
      </div>
    )
  }

  if (!shippingMethods?.length) {
    return (
      <div className="w-full p-8 border border-ui-border-base rounded-rounded bg-ui-bg-subtle">
        <Text className="text-ui-fg-base txt-medium">
          {t("noShippingMethods")}
        </Text>
      </div>
    )
  }

  if (!paymentMethods?.length) {
    return (
      <div className="w-full p-8 border border-ui-border-base rounded-rounded bg-ui-bg-subtle">
        <Text className="text-ui-fg-base txt-medium">
          {t("noPaymentMethods")}
        </Text>
      </div>
    )
  }

  return (
    <div className="w-full grid grid-cols-1 gap-y-8">
      <Addresses cart={cart} customer={customer} />

      <Shipping cart={cart} availableShippingMethods={shippingMethods} />

      <Payment cart={cart} availablePaymentMethods={paymentMethods} />

      <Review cart={cart} />
    </div>
  )
}
