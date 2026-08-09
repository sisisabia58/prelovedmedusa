import { HttpTypes } from "@medusajs/types"
import { Heading, Text } from "@modules/common/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ConditionBadge from "@modules/products/components/condition-badge"
import SellerLink from "@modules/products/components/seller-link"
import { StoreSeller } from "@lib/data/sellers"

type ProductInfoProps = {
  product: HttpTypes.StoreProduct
  seller?: StoreSeller | null
}

const ProductInfo = ({ product, seller }: ProductInfoProps) => {
  const condition =
    typeof product.metadata?.condition === "string"
      ? product.metadata.condition
      : null

  const metadataSeller =
    typeof product.metadata?.seller_handle === "string" &&
    typeof product.metadata?.seller_name === "string"
      ? {
          handle: product.metadata.seller_handle,
          name: product.metadata.seller_name,
        }
      : null

  const displaySeller = seller ?? metadataSeller

  return (
    <div id="product-info">
      <div className="flex flex-col gap-y-4 lg:max-w-[500px] mx-auto">
        {product.collection && (
          <LocalizedClientLink
            href={`/collections/${product.collection.handle}`}
            className="text-medium text-ui-fg-muted hover:text-ui-fg-subtle"
          >
            {product.collection.title}
          </LocalizedClientLink>
        )}
        <Heading
          level="h2"
          className="text-3xl leading-10 text-ui-fg-base"
          data-testid="product-title"
        >
          {product.title}
        </Heading>

        <div className="flex flex-wrap items-center gap-2">
          {condition && <ConditionBadge condition={condition} />}
          {displaySeller && <SellerLink seller={displaySeller} />}
        </div>

        <Text
          className="text-medium text-ui-fg-subtle whitespace-pre-line"
          data-testid="product-description"
        >
          {product.description}
        </Text>
      </div>
    </div>
  )
}

export default ProductInfo
