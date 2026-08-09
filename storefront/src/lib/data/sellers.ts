"use server"

import { sdk } from "@lib/config"
import { HttpTypes } from "@medusajs/types"
import { getCacheOptions } from "./cookies"

export type StoreSeller = {
  id: string
  name: string
  handle: string
  description?: string | null
  logo_url?: string | null
  is_active: boolean
  products?: HttpTypes.StoreProduct[]
}

export const listSellers = async (): Promise<StoreSeller[]> => {
  const next = {
    ...(await getCacheOptions("sellers")),
  }

  return sdk.client
    .fetch<{ sellers: StoreSeller[] }>("/store/sellers", {
      next,
      cache: "force-cache",
    })
    .then(({ sellers }) => sellers)
}

export const getSellerByHandle = async (
  handle: string
): Promise<StoreSeller | null> => {
  const next = {
    ...(await getCacheOptions("sellers")),
  }

  return sdk.client
    .fetch<{ seller: StoreSeller }>(`/store/sellers/${handle}`, {
      next,
      cache: "force-cache",
    })
    .then(({ seller }) => seller)
    .catch(() => null)
}

export const getSellerByProductHandle = async (
  productHandle: string
): Promise<StoreSeller | null> => {
  const next = {
    ...(await getCacheOptions("sellers")),
  }

  return sdk.client
    .fetch<{ seller: StoreSeller }>(`/store/products/${productHandle}/seller`, {
      next,
      cache: "force-cache",
    })
    .then(({ seller }) => seller)
    .catch(() => null)
}
