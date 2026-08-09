import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { Modules, PaymentWebhookEvents } from "@medusajs/framework/utils"

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  const eventBus = req.scope.resolve(Modules.EVENT_BUS)

  await eventBus.emit(
    {
      name: PaymentWebhookEvents.WebhookReceived,
      data: {
        provider: "midtrans_midtrans",
        payload: {
          data: req.body,
          rawData: req.rawBody,
          headers: req.headers,
        },
      },
    },
    {
      delay: 5000,
      attempts: 3,
    }
  )

  res.status(200).json({ received: true })
}
