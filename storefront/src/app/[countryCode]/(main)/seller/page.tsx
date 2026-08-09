import { redirect } from "next/navigation"
import { retrieveSeller } from "@lib/data/seller-auth"

export default async function SellerIndexPage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const seller = await retrieveSeller()

  if (seller) {
    redirect(`/${countryCode}/seller/dashboard`)
  }

  redirect(`/${countryCode}/seller/register`)
}
