import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import {
  createApiKeysWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
} from "@medusajs/medusa/core-flows"

export default async function getPublishableKey({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const { data: existingKeys } = await query.graph({
    entity: "api_key",
    fields: ["id", "title", "token", "type"],
    filters: {
      type: "publishable",
    },
  })

  const existing = existingKeys?.find((key) => key.token)

  if (existing?.token) {
    logger.info(`PUBLISHABLE_KEY=${existing.token}`)
    return
  }

  const { data: salesChannels } = await query.graph({
    entity: "sales_channel",
    fields: ["id", "name"],
  })

  const salesChannelId = salesChannels?.[0]?.id

  if (!salesChannelId) {
    throw new Error("No sales channel found. Run seed first.")
  }

  const {
    result: [publishableApiKey],
  } = await createApiKeysWorkflow(container).run({
    input: {
      api_keys: [
        {
          title: "Storefront",
          type: "publishable",
          created_by: "",
        },
      ],
    },
  })

  await linkSalesChannelsToApiKeyWorkflow(container).run({
    input: {
      id: publishableApiKey.id,
      add: [salesChannelId],
    },
  })

  const { data: createdKeys } = await query.graph({
    entity: "api_key",
    fields: ["id", "title", "token", "type"],
    filters: {
      id: publishableApiKey.id,
    },
  })

  const token = createdKeys?.[0]?.token

  if (!token) {
    throw new Error("Publishable key was created but token is unavailable")
  }

  logger.info(`PUBLISHABLE_KEY=${token}`)
}
