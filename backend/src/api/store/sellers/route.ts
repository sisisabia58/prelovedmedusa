import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { SELLER_MODULE } from "../../../modules/seller"
import SellerModuleService from "../../../modules/seller/service"

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const sellerModuleService: SellerModuleService =
    req.scope.resolve(SELLER_MODULE)

  const sellers = await sellerModuleService.listSellers({
    is_active: true,
  })

  res.json({ sellers })
}
