import { retrieveSeller } from "@lib/data/seller-auth"
import ProductCreateForm from "@modules/seller-portal/components/product-create-form"
import { Heading } from "@modules/common/components/ui"
import { Metadata } from "next"
import { redirect } from "next/navigation"

export const metadata: Metadata = {
  title: "Tambah Produk | Preloved",
}

export default async function SellerNewProductPage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const profile = await retrieveSeller()

  if (!profile) {
    redirect(`/${countryCode}/seller/login`)
  }

  return (
    <div className="flex flex-col gap-6">
      <Heading level="h1" className="text-2xl font-normal">
        Tambah produk baru
      </Heading>
      <ProductCreateForm />
    </div>
  )
}
