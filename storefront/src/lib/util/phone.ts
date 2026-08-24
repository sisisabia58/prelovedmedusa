const INDONESIA_COUNTRY_CODE = "62"

/**
 * Strip non-digit characters and normalize Indonesian phone numbers to +62 format.
 */
export function normalizeIndonesianPhone(input: string): string {
  const digits = input.replace(/\D/g, "")

  if (!digits) {
    return ""
  }

  let normalized = digits

  if (normalized.startsWith("0")) {
    normalized = INDONESIA_COUNTRY_CODE + normalized.slice(1)
  } else if (!normalized.startsWith(INDONESIA_COUNTRY_CODE)) {
    normalized = INDONESIA_COUNTRY_CODE + normalized
  }

  return `+${normalized}`
}

/**
 * Validate an Indonesian mobile or landline number in +62 format.
 * Mobile: +62 8xx xxxx xxxx (10-13 digits after country code)
 * Landline: +62 area code + number (9-12 digits after country code)
 */
export function isValidIndonesianPhone(input: string): boolean {
  const normalized = normalizeIndonesianPhone(input)

  if (!normalized.startsWith("+62")) {
    return false
  }

  const nationalNumber = normalized.slice(3)

  if (nationalNumber.length < 8 || nationalNumber.length > 13) {
    return false
  }

  // Mobile numbers start with 8
  if (nationalNumber.startsWith("8")) {
    return /^8\d{8,12}$/.test(nationalNumber)
  }

  // Landline numbers start with area codes 2-7
  return /^[2-7]\d{7,11}$/.test(nationalNumber)
}

export type PhoneValidationResult = {
  valid: boolean
  normalized: string
}

export function validateIndonesianPhone(input: string): PhoneValidationResult {
  const normalized = normalizeIndonesianPhone(input)

  return {
    valid: isValidIndonesianPhone(input),
    normalized,
  }
}
