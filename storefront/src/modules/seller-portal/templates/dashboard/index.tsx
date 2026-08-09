import { SellerMeResponse } from "@lib/data/seller-auth"
import { SellerProduct } from "@lib/data/seller-portal"
import { convertToLocale } from "@lib/util/money"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Button, Heading, Text } from "@modules/common/components/ui"
import SellerSignoutButton from "@modules/seller-portal/components/signout-button"

type Props = {
  profile: SellerMeResponse
  products: SellerProduct[]
  countryCode: string
}

export default function SellerDashboard({
  profile,
  products,
  countryCode,
}: Props) {
  return (
    <div className="flex flex-col gap-8 w-full">
      <div className="flex flex-col small:flex-row small:items-start small:justify-between gap-4">
        <div>
          <Heading level="h1" className="text-2xl font-normal">
            {profile.seller.name}
          </Heading>
          <Text className="text-ui-fg-subtle mt-1">
            @{profile.seller.handle} · {profile.admin.email}
          </Text>
          {profile.seller.description && (
            <Text className="text-sm text-ui-fg-subtle mt-3 max-w-xl">
              {profile.seller.description}
            </Text>
          )}
        </div>
        <div className="flex gap-3">
          <LocalizedClientLink href={`/sellers/${profile.seller.handle}`}>
            <Button variant="secondary" size="small">
              Lihat toko publik
            </Button>
          </LocalizedClientLink>
          <SellerSignoutButton countryCode={countryCode} />
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-ui-border-base pt-8">
        <Heading level="h2" className="text-xl font-normal">
          Produk saya
        </Heading>
        <LocalizedClientLink href="/seller/dashboard/products/new">
          <Button size="small">+ Tambah produk</Button>
        </LocalizedClientLink>
      </div>

      {products.length === 0 ? (
        <div className="rounded-lg border border-dashed border-ui-border-base p-10 text-center">
          <Text className="text-ui-fg-subtle mb-4">
            Belum ada produk. Tambahkan listing pertama Anda.
          </Text>
          <LocalizedClientLink href="/seller/dashboard/products/new">
            <Button>Tambah produk</Button>
          </LocalizedClientLink>
        </div>
      ) : (
        <ul className="divide-y divide-ui-border-base border border-ui-border-base rounded-lg">
          {products.map((product) => {
            const price =
              product.variants?.[0]?.calculated_price?.calculated_amount ??
              product.variants?.[0]?.prices?.[0]?.amount

            return (
              <li
                key={product.id}
                className="flex items-center justify-between gap-4 px-4 py-3"
              >
                <div>
                  <LocalizedClientLink
                    href={`/products/${product.handle}`}
                    className="font-medium hover:underline"
                  >
                    {product.title}
                  </LocalizedClientLink>
                  <Text className="text-xs text-ui-fg-subtle mt-1">
                    {product.status}
                    {typeof product.metadata?.condition === "string"
                      ? ` · ${product.metadata.condition}`
                      : ""}
                  </Text>
                </div>
                {price != null && (
                  <Text className="text-sm shrink-0">
                    {convertToLocale({
                      amount: price,
                      currency_code: "idr",
                    })}
                  </Text>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
