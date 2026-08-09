import { ReactNode } from "react"

export default function SellerPortalLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <div className="flex-1 small:py-12" data-testid="seller-portal-page">
      <div className="content-container max-w-3xl mx-auto bg-white py-12">
        {children}
      </div>
    </div>
  )
}
