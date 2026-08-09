import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

type OrderPlacedEvent = {
  id: string
}

export default async function orderPlacedHandler({
  event: { data },
  container,
}: SubscriberArgs<OrderPlacedEvent>) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const orderId = data.id
  const resendApiKey = process.env.RESEND_API_KEY
  const fromEmail = process.env.RESEND_FROM_EMAIL || "orders@preloved.local"

  if (!resendApiKey) {
    logger.info(
      `Order placed: ${orderId} — RESEND_API_KEY not set, skipping email`
    )
    return
  }

  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: orders } = await query.graph({
    entity: "order",
    fields: ["id", "email", "display_id", "total", "currency_code"],
    filters: { id: orderId },
  })

  const order = orders?.[0]

  if (!order?.email) {
    logger.warn(`Order placed: ${orderId} — no customer email, skipping`)
    return
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromEmail,
      to: order.email,
      subject: `Pesanan #${order.display_id} dikonfirmasi — Preloved`,
      html: `<p>Terima kasih telah berbelanja di Preloved!</p><p>Pesanan Anda #${order.display_id} telah diterima.</p>`,
    }),
  })

  if (!response.ok) {
    const errorBody = await response.text()
    logger.error(
      `Failed to send order confirmation for ${orderId}: ${errorBody}`
    )
    return
  }

  logger.info(`Order confirmation email sent for ${orderId}`)
}

export const config: SubscriberConfig = {
  event: "order.placed",
}
