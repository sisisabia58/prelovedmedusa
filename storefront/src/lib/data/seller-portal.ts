"use server"

import { sdk } from "@lib/config"
import { HttpTypes } from "@medusajs/types"
import { revalidatePath } from "next/cache"
import { getSellerAuthHeaders } from "./seller-cookies"

export type SellerProduct = HttpTypes.StoreProduct

export async function listSellerProducts(): Promise<SellerProduct[]> {
  const authHeaders = await getSellerAuthHeaders()

  if (!authHeaders.authorization) {
    return []
  }

  const { products } = await sdk.client
    .fetch<{ products: SellerProduct[] }>("/sellers/products", {
      method: "GET",
      headers: authHeaders,
      cache: "no-store",
    })
    .catch(() => ({ products: [] }))

  return products ?? []
}

export async function uploadSellerImages(
  formData: FormData
): Promise<{ files?: { url: string }[]; error?: string }> {
  const authHeaders = await getSellerAuthHeaders()

  if (!authHeaders.authorization) {
    return { error: "Anda harus masuk sebagai penjual." }
  }

  const backendUrl =
    process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000"
  const files = formData.getAll("files")

  if (!files.length) {
    return { error: "Pilih minimal satu gambar." }
  }

  const body = new FormData()
  for (const file of files) {
    body.append("files", file)
  }

  try {
    const response = await fetch(`${backendUrl}/sellers/uploads`, {
      method: "POST",
      headers: {
        authorization: authHeaders.authorization,
      },
      body,
    })

    if (!response.ok) {
      const text = await response.text()
      return { error: text || "Gagal mengunggah gambar." }
    }

    const data = (await response.json()) as { files: { url: string }[] }
    return { files: data.files }
  } catch (error) {
    return { error: String(error) }
  }
}

export type CreateSellerProductInput = {
  title: string
  description?: string
  price: number
  condition: string
  age_range?: string
  imageUrls: string[]
}

export async function createSellerProduct(
  input: CreateSellerProductInput
): Promise<{ product?: SellerProduct; error?: string }> {
  const authHeaders = await getSellerAuthHeaders()

  if (!authHeaders.authorization) {
    return { error: "Anda harus masuk sebagai penjual." }
  }

  const thumbnail = input.imageUrls[0]
  const images = input.imageUrls.map((url) => ({ url }))

  const body = {
    title: input.title,
    description: input.description,
    status: "published",
    thumbnail,
    images,
    metadata: {
      condition: input.condition,
      ...(input.age_range ? { age_range: input.age_range } : {}),
    },
    options: [{ title: "Default", values: ["Default"] }],
    variants: [
      {
        title: "Default",
        prices: [{ currency_code: "idr", amount: input.price }],
        manage_inventory: false,
        options: { Default: "Default" },
      },
    ],
  }

  try {
    const { product } = await sdk.client.fetch<{ product: SellerProduct }>(
      "/sellers/products",
      {
        method: "POST",
        headers: authHeaders,
        body,
      }
    )

    revalidatePath("/", "layout")
    return { product }
  } catch (error) {
    return { error: String(error) }
  }
}
