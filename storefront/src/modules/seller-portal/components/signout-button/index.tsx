"use client"

import { sellerSignout } from "@lib/data/seller-auth"
import { Button } from "@modules/common/components/ui"

export default function SellerSignoutButton({
  countryCode,
}: {
  countryCode: string
}) {
  return (
    <form action={sellerSignout.bind(null, countryCode)}>
      <Button type="submit" variant="transparent" size="small">
        Keluar
      </Button>
    </form>
  )
}
