import { CreateProductWorkflowInputDTO } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import {
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import {
  createProductsWorkflow,
  CreateProductsWorkflowInput,
  createRemoteLinkStep,
  useQueryGraphStep,
} from "@medusajs/medusa/core-flows"
import { SELLER_MODULE } from "../../../modules/seller"

type WorkflowInput = {
  seller_admin_id: string
  product: CreateProductWorkflowInputDTO
}

const createSellerProductWorkflow = createWorkflow(
  "create-seller-product",
  (input: WorkflowInput) => {
    const { data: stores } = useQueryGraphStep({
      entity: "store",
      fields: ["default_sales_channel_id"],
    })

    const productData = transform(
      {
        input,
        stores,
      },
      (data) => {
        return {
          products: [
            {
              ...data.input.product,
              sales_channels: [
                {
                  id: data.stores[0].default_sales_channel_id,
                },
              ],
            },
          ],
        }
      }
    )

    const createdProducts = createProductsWorkflow.runAsStep({
      input: productData as CreateProductsWorkflowInput,
    })

    const { data: sellerAdmins } = useQueryGraphStep({
      entity: "seller_admin",
      fields: ["seller.id"],
      filters: {
        id: input.seller_admin_id,
      },
    }).config({ name: "retrieve-seller-admins" })

    const linksToCreate = transform(
      {
        createdProducts,
        sellerAdmins,
      },
      (data) => {
        return data.createdProducts.map((product) => {
          return {
            [SELLER_MODULE]: {
              seller_id: data.sellerAdmins[0].seller.id,
            },
            [Modules.PRODUCT]: {
              product_id: product.id,
            },
          }
        })
      }
    )

    createRemoteLinkStep(linksToCreate)

    const { data: products } = useQueryGraphStep({
      entity: "product",
      fields: ["*", "variants.*"],
      filters: {
        id: createdProducts[0].id,
      },
    }).config({ name: "retrieve-products" })

    return new WorkflowResponse({
      product: products[0],
    })
  }
)

export default createSellerProductWorkflow
