import {
  authenticate,
  defineMiddlewares,
  MedusaNextFunction,
  MedusaRequest,
  MedusaResponse,
  validateAndTransformBody,
} from "@medusajs/framework/http"
import { AdminCreateProduct } from "@medusajs/medusa/api/admin/products/validators"
import multer from "multer"
import { PostSellerCreateSchema } from "./sellers/route"

const upload = multer({ storage: multer.memoryStorage() })

const uploadFilesMiddleware = (
  req: MedusaRequest,
  res: MedusaResponse,
  next: MedusaNextFunction
) => {
  upload.array("files")(req as any, res as any, next)
}

export default defineMiddlewares({
  routes: [
    {
      matcher: "/sellers",
      method: ["POST"],
      middlewares: [
        authenticate("seller", ["session", "bearer"], {
          allowUnregistered: true,
        }),
        validateAndTransformBody(PostSellerCreateSchema),
      ],
    },
    {
      matcher: "/sellers/uploads",
      method: ["POST"],
      middlewares: [
        authenticate("seller", ["session", "bearer"]),
        uploadFilesMiddleware,
      ],
    },
    {
      matcher: "/sellers/products",
      method: ["POST"],
      middlewares: [validateAndTransformBody(AdminCreateProduct)],
    },
    {
      matcher: "/sellers/*",
      middlewares: [authenticate("seller", ["session", "bearer"])],
    },
  ],
})
