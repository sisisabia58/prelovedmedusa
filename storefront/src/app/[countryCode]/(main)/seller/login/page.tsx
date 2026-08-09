import SellerLoginForm from "@modules/seller-portal/components/login-form"
import { retrieveSeller } from "@lib/data/seller-auth"
import { Metadata } from "next"
import { redirect } from "next/navigation"

export const metadata: Metadata = {
  title: "Masuk Penjual | Preloved",
}

export default async function SellerLoginPage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const seller = await retrieveSeller()

  if (seller) {
    redirect(`/${countryCode}/seller/dashboard`)
  }

  return <SellerLoginForm />
}
