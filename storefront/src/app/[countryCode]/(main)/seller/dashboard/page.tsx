import { retrieveSeller } from "@lib/data/seller-auth"
import { listSellerProducts } from "@lib/data/seller-portal"
import SellerDashboard from "@modules/seller-portal/templates/dashboard"
import { Metadata } from "next"
import { redirect } from "next/navigation"

export const metadata: Metadata = {
  title: "Dashboard Penjual | Preloved",
}

export default async function SellerDashboardPage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const profile = await retrieveSeller()

  if (!profile) {
    redirect(`/${countryCode}/seller/login`)
  }

  const products = await listSellerProducts()

  return (
    <SellerDashboard
      profile={profile}
      products={products}
      countryCode={countryCode}
    />
  )
}
