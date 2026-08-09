import { listSellers } from "@lib/data/sellers"
import SellerCard from "@modules/sellers/components/seller-card"

export default async function SellersTemplate() {
  const sellers = await listSellers()

  return (
    <div className="content-container py-6">
      <div className="mb-8">
        <h1 className="text-2xl-semi">Penjual</h1>
        <p className="text-ui-fg-subtle mt-2">
          Temukan penjual preloved terpercaya di Preloved.
        </p>
      </div>
      <ul className="grid grid-cols-1 small:grid-cols-2 medium:grid-cols-3 gap-6">
        {sellers.map((seller) => (
          <li key={seller.id}>
            <SellerCard seller={seller} />
          </li>
        ))}
      </ul>
    </div>
  )
}
