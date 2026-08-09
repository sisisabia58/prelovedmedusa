import { Metadata } from "next"

import SellersTemplate from "@modules/sellers/templates"

export const metadata: Metadata = {
  title: "Penjual | Preloved",
  description: "Daftar penjual barang anak preloved di Preloved.",
}

export default function SellersPage() {
  return <SellersTemplate />
}
