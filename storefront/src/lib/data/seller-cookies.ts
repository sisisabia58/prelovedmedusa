import "server-only"
import { cookies as nextCookies } from "next/headers"

const SELLER_TOKEN_COOKIE = "_medusa_seller_jwt"

export const getSellerAuthHeaders = async (): Promise<
  { authorization: string } | Record<string, never>
> => {
  try {
    const cookies = await nextCookies()
    const token = cookies.get(SELLER_TOKEN_COOKIE)?.value

    if (!token) {
      return {}
    }

    return { authorization: `Bearer ${token}` }
  } catch {
    return {}
  }
}

export const setSellerAuthToken = async (token: string) => {
  const cookies = await nextCookies()
  cookies.set(SELLER_TOKEN_COOKIE, token, {
    maxAge: 60 * 60 * 24 * 7,
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
  })
}

export const removeSellerAuthToken = async () => {
  const cookies = await nextCookies()
  cookies.set(SELLER_TOKEN_COOKIE, "", {
    maxAge: -1,
  })
}
