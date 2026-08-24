import { Text } from "@modules/common/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { getTranslations } from "next-intl/server"

import { StoreSeller } from "@lib/data/sellers"

type SellerLinkProps = {
  seller: Pick<StoreSeller, "name" | "handle">
  className?: string
}

export default async function SellerLink({
  seller,
  className,
}: SellerLinkProps) {
  const t = await getTranslations("product")

  return (
    <LocalizedClientLink
      href={`/sellers/${seller.handle}`}
      className={className}
    >
      <Text className="text-sm text-ui-fg-muted hover:text-ui-fg-interactive">
        {t("soldBy")} {seller.name}
      </Text>
    </LocalizedClientLink>
  )
}
