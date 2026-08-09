import { Text } from "@modules/common/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { StoreSeller } from "@lib/data/sellers"

type SellerLinkProps = {
  seller: Pick<StoreSeller, "name" | "handle">
  className?: string
}

export default function SellerLink({ seller, className }: SellerLinkProps) {
  return (
    <LocalizedClientLink
      href={`/sellers/${seller.handle}`}
      className={className}
    >
      <Text className="text-sm text-ui-fg-muted hover:text-ui-fg-interactive">
        {seller.name}
      </Text>
    </LocalizedClientLink>
  )
}
