"use client"

import { sellerLogin } from "@lib/data/seller-auth"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useRouter } from "next/navigation"
import { useActionState, useEffect } from "react"

export default function SellerLoginForm() {
  const router = useRouter()
  const [message, formAction] = useActionState(sellerLogin, null)

  useEffect(() => {
    if (message?.state === "success") {
      router.push("./dashboard")
      router.refresh()
    }
  }, [message, router])

  return (
    <div className="max-w-sm w-full flex flex-col items-center">
      <h1 className="text-large-semi uppercase mb-6">Masuk Penjual</h1>
      <p className="text-center text-base-regular text-ui-fg-base mb-8">
        Kelola toko dan produk preloved Anda.
      </p>
      <form className="w-full" action={formAction}>
        <div className="flex flex-col w-full gap-y-2">
          <Input
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            required
          />
          <Input
            label="Kata sandi"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </div>
        <ErrorMessage
          error={message?.state === "error" ? message.error : null}
        />
        <SubmitButton className="w-full mt-6">Masuk</SubmitButton>
      </form>
      <span className="text-center text-ui-fg-base text-small-regular mt-6">
        Belum punya toko?{" "}
        <LocalizedClientLink href="/seller/register" className="underline">
          Daftar sekarang
        </LocalizedClientLink>
      </span>
    </div>
  )
}
