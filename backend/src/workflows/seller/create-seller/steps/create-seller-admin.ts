import {
  createStep,
  StepResponse,
} from "@medusajs/framework/workflows-sdk"
import { SELLER_MODULE } from "../../../../modules/seller"
import SellerModuleService from "../../../../modules/seller/service"

type CreateSellerAdminStepInput = {
  email: string
  first_name?: string
  last_name?: string
  seller_id: string
}

const createSellerAdminStep = createStep(
  "create-seller-admin",
  async (adminData: CreateSellerAdminStepInput, { container }) => {
    const sellerModuleService: SellerModuleService =
      container.resolve(SELLER_MODULE)

    const sellerAdmin = await sellerModuleService.createSellerAdmins(adminData)

    return new StepResponse(sellerAdmin, sellerAdmin.id)
  },
  async (sellerAdminId, { container }) => {
    if (!sellerAdminId) {
      return
    }

    const sellerModuleService: SellerModuleService =
      container.resolve(SELLER_MODULE)

    await sellerModuleService.deleteSellerAdmins(sellerAdminId)
  }
)

export default createSellerAdminStep
