import { Suspense } from "react"

import { StoreSeller } from "@lib/data/sellers"
import { OptionValueIds } from "@lib/util/product-option-filters"
import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import PaginatedProducts from "@modules/store/templates/paginated-products"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import { Text } from "@modules/common/components/ui"

export default function SellerDetailTemplate({
  seller,
  sortBy,
  page,
  countryCode,
  optionValueIds,
}: {
  seller: StoreSeller
  sortBy?: SortOptions
  page?: string
  countryCode: string
  optionValueIds?: OptionValueIds
}) {
  const pageNumber = page ? parseInt(page) : 1
  const sort = sortBy || "created_at"
  const productIds = seller.products?.map((product) => product.id!).filter(Boolean)

  return (
    <div className="content-container py-6">
      <div className="mb-8">
        <h1 className="text-2xl-semi">{seller.name}</h1>
        {seller.description && (
          <Text className="text-ui-fg-subtle mt-2">{seller.description}</Text>
        )}
      </div>
      <Suspense fallback={<SkeletonProductGrid numberOfProducts={productIds?.length} />}>
        <PaginatedProducts
          sortBy={sort}
          page={pageNumber}
          productsIds={productIds}
          countryCode={countryCode}
          optionValueIds={optionValueIds}
        />
      </Suspense>
    </div>
  )
}
