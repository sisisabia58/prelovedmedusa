"use client"

import { Heading } from "@modules/common/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useTranslations } from "next-intl"

const Help = () => {
  const t = useTranslations("order")

  return (
    <div className="mt-6">
      <Heading className="text-base-semi">{t("help")}</Heading>
      <div className="text-base-regular my-2">
        <ul className="gap-y-2 flex flex-col">
          <li>
            <LocalizedClientLink href="/contact">
              {t("contactLink")}
            </LocalizedClientLink>
          </li>
          <li>
            <LocalizedClientLink href="/returns">
              {t("returnsLink")}
            </LocalizedClientLink>
          </li>
        </ul>
      </div>
    </div>
  )
}

export default Help
