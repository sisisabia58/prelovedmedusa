"use client"

import { sellerRegister } from "@lib/data/seller-auth"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useRouter } from "next/navigation"
import { useActionState, useEffect } from "react"

export default function SellerRegisterForm() {
  const router = useRouter()
  const [message, formAction] = useActionState(sellerRegister, null)

  useEffect(() => {
    if (message?.state === "success") {
      router.push("./dashboard")
      router.refresh()
    }
  }, [message, router])

  return (
    <div className="max-w-md w-full flex flex-col items-center">
      <h1 className="text-large-semi uppercase mb-6">Daftar Penjual</h1>
      <p className="text-center text-base-regular text-ui-fg-base mb-8">
        Buat akun penjual dan mulai listing barang preloved.
      </p>
      <form className="w-full" action={formAction}>
        <div className="flex flex-col w-full gap-y-2">
          <Input label="Nama toko" name="name" required />
          <Input
            label="Handle toko (opsional)"
            name="handle"
            placeholder="mama-rina"
          />
          <Input label="Nama depan" name="first_name" />
          <Input label="Email" name="email" type="email" required />
          <Input
            label="Kata sandi"
            name="password"
            type="password"
            autoComplete="new-password"
            required
          />
          <Input
            label="Deskripsi toko (opsional)"
            name="description"
          />
        </div>
        <ErrorMessage
          error={message?.state === "error" ? message.error : null}
        />
        <SubmitButton className="w-full mt-6">Buat toko</SubmitButton>
      </form>
      <span className="text-center text-ui-fg-base text-small-regular mt-6">
        Sudah punya akun?{" "}
        <LocalizedClientLink href="/seller/login" className="underline">
          Masuk
        </LocalizedClientLink>
      </span>
    </div>
  )
}
