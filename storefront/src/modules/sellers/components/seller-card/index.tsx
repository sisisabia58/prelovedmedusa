import { Text } from "@modules/common/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { StoreSeller } from "@lib/data/sellers"

type SellerCardProps = {
  seller: StoreSeller
}

export default function SellerCard({ seller }: SellerCardProps) {
  const productCount = seller.products?.length ?? 0

  return (
    <LocalizedClientLink
      href={`/sellers/${seller.handle}`}
      className="group border border-ui-border-base rounded-rounded p-6 hover:shadow-elevation-card-hover transition-shadow duration-150"
    >
      <Text className="text-lg text-ui-fg-base group-hover:text-ui-fg-interactive">
        {seller.name}
      </Text>
      {seller.description && (
        <Text className="text-sm text-ui-fg-subtle mt-2 line-clamp-2">
          {seller.description}
        </Text>
      )}
      <Text className="text-xs text-ui-fg-muted mt-4">
        {productCount} {productCount === 1 ? "produk" : "produk"}
      </Text>
    </LocalizedClientLink>
  )
}
