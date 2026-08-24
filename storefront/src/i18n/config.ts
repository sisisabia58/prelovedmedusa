export const locales = ["id", "en"] as const

export type UiLocale = (typeof locales)[number]

export const defaultLocale: UiLocale = "id"

export const LOCALE_COOKIE_NAME = "NEXT_LOCALE"

export function isValidLocale(locale: string): locale is UiLocale {
  return locales.includes(locale as UiLocale)
}

/**
 * Maps Medusa/backend locale codes (e.g. "id-ID", "en-US") to UI locale codes.
 */
export function mapToUiLocale(code: string | null | undefined): UiLocale {
  if (!code) {
    return defaultLocale
  }

  const base = code.split(/[-_]/)[0]?.toLowerCase()

  if (base && isValidLocale(base)) {
    return base
  }

  return defaultLocale
}
