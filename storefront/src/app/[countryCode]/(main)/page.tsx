import { Metadata } from "next"

import CategoryGrid from "@modules/home/components/category-grid"
import Hero from "@modules/home/components/hero"
import LatestProducts from "@modules/home/components/latest-products"
import SellerCta from "@modules/home/components/seller-cta"
import ValueProps from "@modules/home/components/value-props"
import { listCategories } from "@lib/data/categories"
import { getRegion } from "@lib/data/regions"

export const metadata: Metadata = {
  title: "Preloved — Marketplace Barang Anak Preloved",
  description:
    "Beli dan jual pakaian, mainan, dan perlengkapan bayi preloved berkualitas di Indonesia.",
}

export default async function Home(props: {
  params: Promise<{ countryCode: string }>
}) {
  const params = await props.params
  const { countryCode } = params

  const [region, categories] = await Promise.all([
    getRegion(countryCode),
    listCategories(),
  ])

  if (!region) {
    return null
  }

  return (
    <>
      <Hero />
      {categories && <CategoryGrid categories={categories} />}
      <LatestProducts countryCode={countryCode} region={region} />
      <ValueProps />
      <SellerCta />
    </>
  )
}
