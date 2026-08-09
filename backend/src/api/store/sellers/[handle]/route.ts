import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import {
  ContainerRegistrationKeys,
  MedusaError,
} from "@medusajs/framework/utils"

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { handle } = req.params

  const { data: sellers } = await query.graph({
    entity: "seller",
    fields: ["*", "products.*", "products.variants.*"],
    filters: { handle, is_active: true },
  })

  const seller = sellers?.[0]

  if (!seller) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      `Seller with handle "${handle}" was not found`
    )
  }

  res.json({ seller })
}
