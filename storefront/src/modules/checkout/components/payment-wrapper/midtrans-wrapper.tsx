"use client"

import { loadScript } from "@lib/util/load-script"
import { useEffect } from "react"

type MidtransWrapperProps = {
  clientKey: string
  isProduction: boolean
  children: React.ReactNode
}

export default function MidtransWrapper({
  clientKey,
  isProduction,
  children,
}: MidtransWrapperProps) {
  useEffect(() => {
    const src = isProduction
      ? "https://app.midtrans.com/snap/snap.js"
      : "https://app.sandbox.midtrans.com/snap/snap.js"

    loadScript(src, { "data-client-key": clientKey })
  }, [clientKey, isProduction])

  return <>{children}</>
}
