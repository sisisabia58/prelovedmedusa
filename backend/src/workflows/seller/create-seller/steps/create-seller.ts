import {
  createStep,
  StepResponse,
} from "@medusajs/framework/workflows-sdk"
import { SELLER_MODULE } from "../../../../modules/seller"
import SellerModuleService from "../../../../modules/seller/service"

type CreateSellerStepInput = {
  name: string
  handle?: string
  description?: string | null
  logo_url?: string | null
}

const createSellerStep = createStep(
  "create-seller",
  async (sellerData: CreateSellerStepInput, { container }) => {
    const sellerModuleService: SellerModuleService =
      container.resolve(SELLER_MODULE)

    const seller = await sellerModuleService.createSellers(sellerData)

    return new StepResponse(seller, seller.id)
  },
  async (sellerId, { container }) => {
    if (!sellerId) {
      return
    }

    const sellerModuleService: SellerModuleService =
      container.resolve(SELLER_MODULE)

    await sellerModuleService.deleteSellers(sellerId)
  }
)

export default createSellerStep
