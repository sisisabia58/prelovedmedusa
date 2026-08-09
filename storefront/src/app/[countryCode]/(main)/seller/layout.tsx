import SellerPortalLayout from "@modules/seller-portal/templates/layout"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Portal Penjual | Preloved",
  description: "Kelola toko dan produk preloved Anda.",
}

export default function SellerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <SellerPortalLayout>{children}</SellerPortalLayout>
}
