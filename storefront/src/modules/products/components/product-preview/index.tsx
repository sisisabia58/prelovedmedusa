import { Text } from "@modules/common/components/ui"
import { getProductPrice } from "@lib/util/get-product-price"
import { HttpTypes } from "@medusajs/types"
import { getLocale } from "next-intl/server"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ConditionBadge from "../condition-badge"
import SellerLink from "../seller-link"
import Thumbnail from "../thumbnail"
import PreviewPrice from "./price"

export default async function ProductPreview({
  product,
  isFeatured,
  region: _region,
}: {
  product: HttpTypes.StoreProduct
  isFeatured?: boolean
  region: HttpTypes.StoreRegion
}) {
  // const pricedProduct = await listProducts({
  //   regionId: region.id,
  //   queryParams: { id: [product.id!] },
  // }).then(({ response }) => response.products[0])

  // if (!pricedProduct) {
  //   return null
  // }

  const locale = await getLocale()

  const { cheapestPrice } = getProductPrice({
    product,
    locale,
  })

  const condition =
    typeof product.metadata?.condition === "string"
      ? product.metadata.condition
      : null

  const seller =
    typeof product.metadata?.seller_handle === "string" &&
    typeof product.metadata?.seller_name === "string"
      ? {
          handle: product.metadata.seller_handle,
          name: product.metadata.seller_name,
        }
      : null

  return (
    <LocalizedClientLink href={`/products/${product.handle}`} className="group">
      <div data-testid="product-wrapper">
        <Thumbnail
          thumbnail={product.thumbnail}
          images={product.images}
          size="full"
          isFeatured={isFeatured}
        />
        <div className="flex txt-compact-medium mt-4 justify-between">
          <div className="flex flex-col gap-y-1">
            <Text className="text-ui-fg-subtle" data-testid="product-title">
              {product.title}
            </Text>
            {condition && <ConditionBadge condition={condition} />}
            {seller && <SellerLink seller={seller} />}
          </div>
          <div className="flex items-center gap-x-2">
            {cheapestPrice && <PreviewPrice price={cheapestPrice} />}
          </div>
        </div>
      </div>
    </LocalizedClientLink>
  )
}
