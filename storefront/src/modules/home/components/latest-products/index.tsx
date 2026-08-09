import { listProducts } from "@lib/data/products"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Heading, Text } from "@modules/common/components/ui"
import ProductPreview from "@modules/products/components/product-preview"

export default async function LatestProducts({
  countryCode,
  region,
}: {
  countryCode: string
  region: HttpTypes.StoreRegion
}) {
  const {
    response: { products },
  } = await listProducts({
    countryCode,
    queryParams: {
      limit: 8,
      fields: "*variants.calculated_price",
      order: "-created_at",
    },
  })

  if (!products?.length) {
    return null
  }

  return (
    <section className="content-container py-16 small:py-20 border-t border-ui-border-base">
      <div className="flex items-end justify-between mb-10 gap-4">
        <div className="flex flex-col gap-2">
          <Heading level="h2" className="text-2xl font-normal">
            Baru Ditambahkan
          </Heading>
          <Text className="text-ui-fg-subtle">
            Produk preloved terbaru dari penjual kami
          </Text>
        </div>
        <LocalizedClientLink
          href="/store"
          className="text-sm text-ui-fg-subtle hover:text-ui-fg-base underline-offset-4 hover:underline shrink-0"
        >
          Lihat semua
        </LocalizedClientLink>
      </div>

      <ul className="grid grid-cols-2 small:grid-cols-4 gap-x-6 gap-y-10">
        {products.map((product) => (
          <li key={product.id}>
            <ProductPreview product={product} region={region} isFeatured />
          </li>
        ))}
      </ul>
    </section>
  )
}
