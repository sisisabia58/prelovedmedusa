import { isEmpty } from "./isEmpty"

type ConvertToLocaleParams = {
  amount: number
  currency_code: string
  minimumFractionDigits?: number
  maximumFractionDigits?: number
  locale?: string
}

const UI_LOCALE_TO_FORMAT: Record<string, string> = {
  id: "id-ID",
  en: "en-US",
}

export const resolveMoneyLocale = (
  currency_code: string,
  locale?: string
): string => {
  if (locale) {
    const normalized = locale.split(/[-_]/)[0]?.toLowerCase()

    if (normalized && UI_LOCALE_TO_FORMAT[normalized]) {
      return UI_LOCALE_TO_FORMAT[normalized]
    }

    if (locale.includes("-") || locale.includes("_")) {
      return locale
    }
  }

  return currency_code?.toLowerCase() === "idr" ? "id-ID" : "en-US"
}

export const convertToLocale = ({
  amount,
  currency_code,
  minimumFractionDigits,
  maximumFractionDigits,
  locale,
}: ConvertToLocaleParams) => {
  const formatLocale = resolveMoneyLocale(currency_code, locale)

  return currency_code && !isEmpty(currency_code)
    ? new Intl.NumberFormat(formatLocale, {
        style: "currency",
        currency: currency_code,
        minimumFractionDigits,
        maximumFractionDigits,
      }).format(amount)
    : amount.toString()
}
