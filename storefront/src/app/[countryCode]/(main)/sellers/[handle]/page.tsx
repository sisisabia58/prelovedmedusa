import { Metadata } from "next"
import { notFound } from "next/navigation"

import { getSellerByHandle } from "@lib/data/sellers"
import { parseOptionValueIds } from "@lib/util/product-option-filters"
import SellerDetailTemplate from "@modules/sellers/templates/seller-detail"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"

type Props = {
  params: Promise<{ handle: string; countryCode: string }>
  searchParams: Promise<
    Record<string, string | string[] | undefined> & {
      page?: string
      sortBy?: SortOptions
      optionValueIds?: string | string[]
    }
  >
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params
  const seller = await getSellerByHandle(params.handle)

  if (!seller) {
    notFound()
  }

  return {
    title: `${seller.name} | Preloved`,
    description: seller.description || `Produk preloved dari ${seller.name}`,
  }
}

export default async function SellerPage(props: Props) {
  const params = await props.params
  const searchParams = await props.searchParams
  const { sortBy, page } = searchParams
  const optionValueIds = parseOptionValueIds(searchParams)

  const seller = await getSellerByHandle(params.handle)

  if (!seller) {
    notFound()
  }

  return (
    <SellerDetailTemplate
      seller={seller}
      sortBy={sortBy}
      page={page}
      countryCode={params.countryCode}
      optionValueIds={optionValueIds}
    />
  )
}
