import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import {
  ContainerRegistrationKeys,
  MedusaError,
} from "@medusajs/framework/utils"

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { handle } = req.params

  const { data: products } = await query.graph({
    entity: "product",
    fields: ["id", "seller.*"],
    filters: { handle },
  })

  const product = products?.[0]
  const seller = product?.seller

  if (!seller) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      `No seller found for product "${handle}"`
    )
  }

  res.json({ seller })
}
