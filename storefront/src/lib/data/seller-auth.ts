"use server"

import { sdk } from "@lib/config"
import { FetchError } from "@medusajs/js-sdk"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import {
  getSellerAuthHeaders,
  removeSellerAuthToken,
  setSellerAuthToken,
} from "./seller-cookies"

export type SellerAdmin = {
  id: string
  email: string
  first_name?: string | null
  last_name?: string | null
}

export type SellerProfile = {
  id: string
  name: string
  handle: string
  description?: string | null
  logo_url?: string | null
  is_active?: boolean
}

export type SellerMeResponse = {
  seller: SellerProfile
  admin: SellerAdmin
}

export type SellerAuthState =
  | { state: "error"; error: string }
  | { state: "success" }
  | null

function slugifyHandle(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

export const retrieveSeller = async (): Promise<SellerMeResponse | null> => {
  const authHeaders = await getSellerAuthHeaders()

  if (!authHeaders.authorization) {
    return null
  }

  return sdk.client
    .fetch<SellerMeResponse>("/sellers/me", {
      method: "GET",
      headers: authHeaders,
      cache: "no-store",
    })
    .catch(() => null)
}

export async function sellerLogin(
  _currentState: unknown,
  formData: FormData
): Promise<SellerAuthState> {
  const email = formData.get("email") as string
  const password = formData.get("password") as string

  try {
    const result = await sdk.auth.login("seller", "emailpass", {
      email,
      password,
    })

    if (typeof result !== "string") {
      return {
        state: "error",
        error: "Login memerlukan langkah tambahan yang belum didukung.",
      }
    }

    await setSellerAuthToken(result)
    revalidatePath("/", "layout")
    return { state: "success" }
  } catch (error) {
    return { state: "error", error: String(error) }
  }
}

export async function sellerRegister(
  _currentState: unknown,
  formData: FormData
): Promise<SellerAuthState> {
  const email = formData.get("email") as string
  const password = formData.get("password") as string
  const name = formData.get("name") as string
  const handleInput = (formData.get("handle") as string) || ""
  const first_name = (formData.get("first_name") as string) || undefined
  const description = (formData.get("description") as string) || undefined

  const handle = handleInput.trim() || slugifyHandle(name)

  if (!handle) {
    return { state: "error", error: "Nama toko tidak valid." }
  }

  let registrationToken: string

  try {
    registrationToken = await sdk.auth.register("seller", "emailpass", {
      email,
      password,
    })
  } catch (error) {
    const fetchError = error as FetchError
    if (
      fetchError.statusText === "Unauthorized" &&
      fetchError.message === "Identity with email already exists"
    ) {
      return {
        state: "error",
        error:
          "Email sudah terdaftar. Silakan masuk atau gunakan email lain.",
      }
    }
    return { state: "error", error: String(error) }
  }

  try {
    await sdk.client.fetch("/sellers", {
      method: "POST",
      headers: { authorization: `Bearer ${registrationToken}` },
      body: {
        name,
        handle,
        description,
        admin: {
          email,
          first_name,
        },
      },
    })
  } catch (error) {
    return { state: "error", error: String(error) }
  }

  try {
    const loginToken = (await sdk.auth.login("seller", "emailpass", {
      email,
      password,
    })) as string

    await setSellerAuthToken(loginToken)
    revalidatePath("/", "layout")
    return { state: "success" }
  } catch (error) {
    return {
      state: "error",
      error: `Toko dibuat, tetapi login gagal: ${String(error)}`,
    }
  }
}

export async function sellerSignout(countryCode: string) {
  await removeSellerAuthToken()
  revalidatePath("/", "layout")
  redirect(`/${countryCode}/seller/login`)
}
