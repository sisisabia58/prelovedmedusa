import { MedusaService } from "@medusajs/framework/utils"
import Seller from "./models/seller"
import SellerAdmin from "./models/seller-admin"

class SellerModuleService extends MedusaService({
  Seller,
  SellerAdmin,
}) {}

export default SellerModuleService
