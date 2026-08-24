"use client"

import { useTranslations } from "next-intl"

export default function StorePageTitle() {
  const t = useTranslations("store")

  return (
    <h1 className="mb-8 text-2xl-semi" data-testid="store-page-title">
      {t("allProducts")}
    </h1>
  )
}
