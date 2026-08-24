import { HttpTypes } from "@medusajs/types"
import { getTranslations } from "next-intl/server"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Heading, Text } from "@modules/common/components/ui"

const CATEGORY_ICONS: Record<string, string> = {
  "pakaian-anak": "👕",
  mainan: "🧸",
  "buku-anak": "📚",
  "perlengkapan-bayi": "🍼",
  "sepatu-aksesoris": "👟",
}

export default async function CategoryGrid({
  categories,
}: {
  categories: HttpTypes.StoreProductCategory[]
}) {
  const t = await getTranslations("home")
  const topLevel = categories.filter((category) => !category.parent_category)

  if (!topLevel.length) {
    return null
  }

  return (
    <section className="content-container py-16 small:py-20">
      <div className="flex flex-col gap-2 mb-10">
        <Heading level="h2" className="text-2xl font-normal">
          {t("categoryGridTitle")}
        </Heading>
        <Text className="text-ui-fg-subtle">{t("categoryGridSubtitle")}</Text>
      </div>

      <ul className="grid grid-cols-2 small:grid-cols-3 medium:grid-cols-5 gap-4">
        {topLevel.map((category) => (
          <li key={category.id}>
            <LocalizedClientLink
              href={`/categories/${category.handle}`}
              className="group flex flex-col items-center gap-3 rounded-lg border border-ui-border-base bg-white p-6 text-center transition-colors hover:border-rose-200 hover:bg-rose-50/50"
            >
              <span
                className="text-3xl"
                role="img"
                aria-hidden="true"
              >
                {CATEGORY_ICONS[category.handle] ?? "✨"}
              </span>
              <Text className="text-sm font-medium text-ui-fg-base group-hover:text-ui-fg-base">
                {category.name}
              </Text>
            </LocalizedClientLink>
          </li>
        ))}
      </ul>
    </section>
  )
}
