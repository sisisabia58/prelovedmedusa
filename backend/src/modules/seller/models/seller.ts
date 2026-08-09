import { model } from "@medusajs/framework/utils"
import SellerAdmin from "./seller-admin"

const Seller = model.define("seller", {
  id: model.id().primaryKey(),
  name: model.text(),
  handle: model.text().unique(),
  description: model.text().nullable(),
  logo_url: model.text().nullable(),
  is_active: model.boolean().default(true),
  admins: model.hasMany(() => SellerAdmin, {
    mappedBy: "seller",
  }),
})

export default Seller
