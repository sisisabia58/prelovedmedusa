import { CreateInventoryLevelInput, ExecArgs } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  Modules,
  ProductStatus,
} from "@medusajs/framework/utils"
import {
  createInventoryLevelsWorkflow,
  createProductCategoriesWorkflow,
  createProductsWorkflow,
  createRegionsWorkflow,
  createShippingOptionsWorkflow,
  createShippingProfilesWorkflow,
  createStockLocationsWorkflow,
  createTaxRegionsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
  updateStoresWorkflow,
} from "@medusajs/medusa/core-flows"
import {
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { updateStoresStep } from "@medusajs/medusa/core-flows"
import { ApiKey } from "../../.medusa/types/query-entry-points"
import {
  createApiKeysWorkflow,
} from "@medusajs/medusa/core-flows"
import { SELLER_MODULE } from "../modules/seller"
import SellerModuleService from "../modules/seller/service"

export const INDONESIA_REGION = {
  name: "Indonesia",
  currency_code: "idr",
  countries: ["id"] as string[],
}

export const PRELOVED_CATEGORIES = [
  "Pakaian Anak",
  "Mainan",
  "Buku Anak",
  "Perlengkapan Bayi",
  "Sepatu & Aksesoris",
]

const PRELOVED_SELLERS = [
  { name: "Mama Rina", handle: "mama-rina" },
  { name: "Preloved Kids ID", handle: "preloved-kids-id" },
]

const PRODUCT_SELLER_HANDLES: Record<string, string> = {
  "romper-bayi-6-12": "mama-rina",
  "mainan-blok-kayu": "preloved-kids-id",
  "buku-cerita-anak": "mama-rina",
}

const getSellerMetadata = (productHandle: string) => {
  const sellerHandle = PRODUCT_SELLER_HANDLES[productHandle]
  const seller = PRELOVED_SELLERS.find((entry) => entry.handle === sellerHandle)

  if (!seller) {
    return {}
  }

  return {
    seller_handle: seller.handle,
    seller_name: seller.name,
  }
}

async function seedSellersAndProductLinks(container: ExecArgs["container"]) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const link = container.resolve(ContainerRegistrationKeys.LINK)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const sellerModuleService: SellerModuleService =
    container.resolve(SELLER_MODULE)

  const { data: existingSellers } = await query.graph({
    entity: "seller",
    fields: ["id", "handle"],
  })

  const sellerByHandle = new Map<string, { id: string; handle: string }>(
    existingSellers.map((seller) => [seller.handle, seller])
  )

  for (const sellerData of PRELOVED_SELLERS) {
    if (!sellerByHandle.has(sellerData.handle)) {
      const created = await sellerModuleService.createSellers([
        { ...sellerData, is_active: true },
      ])
      sellerByHandle.set(sellerData.handle, created[0])
    }
  }

  const productModuleService = container.resolve(Modules.PRODUCT)

  const { data: products } = await query.graph({
    entity: "product",
    fields: ["id", "handle", "metadata"],
    filters: { handle: Object.keys(PRODUCT_SELLER_HANDLES) },
  })

  for (const product of products) {
    const sellerHandle = PRODUCT_SELLER_HANDLES[product.handle!]
    const seller = sellerByHandle.get(sellerHandle)

    if (!seller?.id || !product.id) {
      continue
    }

    try {
      await link.create({
        [SELLER_MODULE]: { seller_id: seller.id },
        [Modules.PRODUCT]: { product_id: product.id },
      })
    } catch {
      // Link may already exist on re-run
    }

    const sellerMetadata = getSellerMetadata(product.handle!)
    await productModuleService.updateProducts(product.id, {
      metadata: {
        ...(product.metadata || {}),
        ...sellerMetadata,
      },
    })
  }

  logger.info("Finished seeding sellers and product links.")
}

const updateStoreCurrencies = createWorkflow(
  "update-store-currencies-idr",
  (input: {
    supported_currencies: { currency_code: string; is_default?: boolean }[]
    store_id: string
  }) => {
    const normalizedInput = transform({ input }, (data) => ({
      selector: { id: data.input.store_id },
      update: {
        supported_currencies: data.input.supported_currencies.map(
          (currency) => ({
            currency_code: currency.currency_code,
            is_default: currency.is_default ?? false,
          })
        ),
      },
    }))

    const stores = updateStoresStep(normalizedInput)
    return new WorkflowResponse(stores)
  }
)

export default async function seedPrelovedIndonesiaData({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const link = container.resolve(ContainerRegistrationKeys.LINK)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const fulfillmentModuleService = container.resolve(Modules.FULFILLMENT)
  const salesChannelModuleService = container.resolve(Modules.SALES_CHANNEL)
  const storeModuleService = container.resolve(Modules.STORE)

  const { data: existingRegions } = await query.graph({
    entity: "region",
    fields: ["id", "name"],
    filters: { name: INDONESIA_REGION.name },
  })

  if (existingRegions.length > 0) {
    logger.info("Indonesia region already exists — skipping catalog seed.")
    await seedSellersAndProductLinks(container)
    return
  }

  logger.info("Seeding preloved Indonesia data...")

  const [store] = await storeModuleService.listStores()
  let defaultSalesChannel = await salesChannelModuleService.listSalesChannels({
    name: "Default Sales Channel",
  })

  if (!defaultSalesChannel.length) {
    throw new Error(
      "Default Sales Channel not found. Run the base seed script first."
    )
  }

  await updateStoreCurrencies(container).run({
    input: {
      store_id: store.id,
      supported_currencies: [
        { currency_code: "idr", is_default: true },
        { currency_code: "eur", is_default: false },
        { currency_code: "usd", is_default: false },
      ],
    },
  })

  const { result: regionResult } = await createRegionsWorkflow(container).run({
    input: {
      regions: [
        {
          name: INDONESIA_REGION.name,
          currency_code: INDONESIA_REGION.currency_code,
          countries: INDONESIA_REGION.countries,
          payment_providers: ["pp_system_default"],
        },
      ],
    },
  })
  const region = regionResult[0]

  await createTaxRegionsWorkflow(container).run({
    input: INDONESIA_REGION.countries.map((country_code) => ({
      country_code,
      provider_id: "tp_system",
    })),
  })

  const { result: stockLocationResult } = await createStockLocationsWorkflow(
    container
  ).run({
    input: {
      locations: [
        {
          name: "Indonesia Warehouse",
          address: {
            city: "Jakarta",
            country_code: "ID",
            address_1: "",
          },
        },
      ],
    },
  })
  const stockLocation = stockLocationResult[0]

  await updateStoresWorkflow(container).run({
    input: {
      selector: { id: store.id },
      update: { default_location_id: stockLocation.id },
    },
  })

  await link.create({
    [Modules.STOCK_LOCATION]: { stock_location_id: stockLocation.id },
    [Modules.FULFILLMENT]: { fulfillment_provider_id: "manual_manual" },
  })

  const shippingProfiles = await fulfillmentModuleService.listShippingProfiles({
    type: "default",
  })
  let shippingProfile = shippingProfiles.length ? shippingProfiles[0] : null

  if (!shippingProfile) {
    const { result: shippingProfileResult } =
      await createShippingProfilesWorkflow(container).run({
        input: {
          data: [{ name: "Default Shipping Profile", type: "default" }],
        },
      })
    shippingProfile = shippingProfileResult[0]
  }

  const fulfillmentSet = await fulfillmentModuleService.createFulfillmentSets({
    name: "Indonesia delivery",
    type: "shipping",
    service_zones: [
      {
        name: "Indonesia",
        geo_zones: [{ country_code: "id", type: "country" }],
      },
    ],
  })

  await link.create({
    [Modules.STOCK_LOCATION]: { stock_location_id: stockLocation.id },
    [Modules.FULFILLMENT]: { fulfillment_set_id: fulfillmentSet.id },
  })

  await createShippingOptionsWorkflow(container).run({
    input: [
      {
        name: "Standard Shipping",
        price_type: "flat",
        provider_id: "manual_manual",
        service_zone_id: fulfillmentSet.service_zones[0].id,
        shipping_profile_id: shippingProfile.id,
        type: {
          label: "Standard",
          description: "Pengiriman 3-5 hari kerja.",
          code: "standard",
        },
        prices: [
          { currency_code: "idr", amount: 15000 },
          { region_id: region.id, amount: 15000 },
        ],
        rules: [
          { attribute: "enabled_in_store", value: "true", operator: "eq" },
          { attribute: "is_return", value: "false", operator: "eq" },
        ],
      },
    ],
  })

  await linkSalesChannelsToStockLocationWorkflow(container).run({
    input: {
      id: stockLocation.id,
      add: [defaultSalesChannel[0].id],
    },
  })

  const { data: apiKeys } = await query.graph({
    entity: "api_key",
    fields: ["id"],
    filters: { type: "publishable" },
  })

  let publishableApiKey: ApiKey | null = apiKeys?.[0] ?? null

  if (!publishableApiKey) {
    const {
      result: [publishableApiKeyResult],
    } = await createApiKeysWorkflow(container).run({
      input: {
        api_keys: [
          { title: "Webshop", type: "publishable", created_by: "" },
        ],
      },
    })
    publishableApiKey = publishableApiKeyResult as ApiKey
  }

  await linkSalesChannelsToApiKeyWorkflow(container).run({
    input: {
      id: publishableApiKey.id,
      add: [defaultSalesChannel[0].id],
    },
  })

  const { result: categoryResult } = await createProductCategoriesWorkflow(
    container
  ).run({
    input: {
      product_categories: PRELOVED_CATEGORIES.map((name) => ({
        name,
        is_active: true,
      })),
    },
  })

  const categoryByName = (name: string) =>
    categoryResult.find((cat) => cat.name === name)!

  await createProductsWorkflow(container).run({
    input: {
      products: [
        {
          title: "Romper Bayi 6-12 Bulan",
          category_ids: [categoryByName("Pakaian Anak").id],
          description:
            "Romper preloved kondisi baik, cocok untuk bayi usia 6-12 bulan.",
          handle: "romper-bayi-6-12",
          weight: 200,
          status: ProductStatus.PUBLISHED,
          shipping_profile_id: shippingProfile.id,
          metadata: {
            condition: "good",
            age_range: "6-12m",
            ...getSellerMetadata("romper-bayi-6-12"),
          },
          images: [
            {
              url: "https://medusa-public-images.s3.eu-west-1.amazonaws.com/tee-white-front.png",
            },
          ],
          options: [{ title: "Ukuran", values: ["6-12 Bulan"] }],
          variants: [
            {
              title: "6-12 Bulan",
              sku: "ROMPER-6-12",
              options: { Ukuran: "6-12 Bulan" },
              prices: [{ amount: 75000, currency_code: "idr" }],
            },
          ],
          sales_channels: [{ id: defaultSalesChannel[0].id }],
        },
        {
          title: "Mainan Blok Kayu",
          category_ids: [categoryByName("Mainan").id],
          description: "Mainan edukasi blok kayu, kondisi seperti baru.",
          handle: "mainan-blok-kayu",
          weight: 500,
          status: ProductStatus.PUBLISHED,
          shipping_profile_id: shippingProfile.id,
          metadata: {
            condition: "like_new",
            age_range: "2-4y",
            ...getSellerMetadata("mainan-blok-kayu"),
          },
          images: [
            {
              url: "https://medusa-public-images.s3.eu-west-1.amazonaws.com/sweatshirt-vintage-front.png",
            },
          ],
          options: [{ title: "Default", values: ["Default"] }],
          variants: [
            {
              title: "Default",
              sku: "BLOK-KAYU-01",
              options: { Default: "Default" },
              prices: [{ amount: 120000, currency_code: "idr" }],
            },
          ],
          sales_channels: [{ id: defaultSalesChannel[0].id }],
        },
        {
          title: "Buku Cerita Anak",
          category_ids: [categoryByName("Buku Anak").id],
          description: "Kumpulan cerita anak bergambar, kondisi baik.",
          handle: "buku-cerita-anak",
          weight: 300,
          status: ProductStatus.PUBLISHED,
          shipping_profile_id: shippingProfile.id,
          metadata: {
            condition: "good",
            age_range: "3-6y",
            ...getSellerMetadata("buku-cerita-anak"),
          },
          images: [
            {
              url: "https://medusa-public-images.s3.eu-west-1.amazonaws.com/sweatpants-gray-front.png",
            },
          ],
          options: [{ title: "Default", values: ["Default"] }],
          variants: [
            {
              title: "Default",
              sku: "BUKU-CERITA-01",
              options: { Default: "Default" },
              prices: [{ amount: 35000, currency_code: "idr" }],
            },
          ],
          sales_channels: [{ id: defaultSalesChannel[0].id }],
        },
      ],
    },
  })

  const { data: inventoryItems } = await query.graph({
    entity: "inventory_item",
    fields: ["id"],
  })

  const inventoryLevels: CreateInventoryLevelInput[] = inventoryItems.map(
    (inventoryItem) => ({
      location_id: stockLocation.id,
      stocked_quantity: 100,
      inventory_item_id: inventoryItem.id,
    })
  )

  if (inventoryLevels.length) {
    await createInventoryLevelsWorkflow(container).run({
      input: { inventory_levels: inventoryLevels },
    })
  }

  logger.info("Finished seeding preloved Indonesia data.")
  await seedSellersAndProductLinks(container)
}
