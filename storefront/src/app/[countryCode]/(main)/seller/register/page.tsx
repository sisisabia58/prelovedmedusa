import SellerRegisterForm from "@modules/seller-portal/components/register-form"
import { retrieveSeller } from "@lib/data/seller-auth"
import { Metadata } from "next"
import { redirect } from "next/navigation"

export const metadata: Metadata = {
  title: "Daftar Penjual | Preloved",
}

export default async function SellerRegisterPage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const seller = await retrieveSeller()

  if (seller) {
    redirect(`/${countryCode}/seller/dashboard`)
  }

  return <SellerRegisterForm />
}
