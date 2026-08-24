"use client"

import {
  isValidIndonesianPhone,
  normalizeIndonesianPhone,
} from "@lib/util/phone"
import { Text } from "@modules/common/components/ui"
import { useTranslations } from "next-intl"
import { useEffect, useState } from "react"

type PhoneInputProps = {
  name: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  required?: boolean
  "data-testid"?: string
}

const PhoneInput = ({
  name,
  value,
  onChange,
  required = false,
  "data-testid": dataTestId,
}: PhoneInputProps) => {
  const t = useTranslations("checkout.phone")
  const [displayValue, setDisplayValue] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [touched, setTouched] = useState(false)

  useEffect(() => {
    if (value) {
      const digits = value.replace(/\D/g, "")
      if (digits.startsWith("62")) {
        setDisplayValue(digits.slice(2))
      } else if (digits.startsWith("0")) {
        setDisplayValue(digits.slice(1))
      } else {
        setDisplayValue(digits)
      }
    }
  }, [value])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "")
    setDisplayValue(raw)
    setTouched(true)

    const normalized = raw ? normalizeIndonesianPhone(raw) : ""

    if (raw && !isValidIndonesianPhone(raw)) {
      setError(t("invalid"))
    } else {
      setError(null)
    }

    onChange({
      target: {
        name,
        value: normalized,
      },
    } as React.ChangeEvent<HTMLInputElement>)
  }

  const handleBlur = () => {
    setTouched(true)
    if (required && !value) {
      setError(t("required"))
    } else if (value && !isValidIndonesianPhone(value)) {
      setError(t("invalid"))
    }
  }

  return (
    <div className="flex flex-col w-full">
      <div className="flex relative z-0 w-full txt-compact-medium">
        <span className="flex items-center px-3 h-11 mt-0 bg-ui-bg-subtle border border-r-0 rounded-l-md border-ui-border-base text-ui-fg-subtle">
          +62
        </span>
        <input
          type="tel"
          value={displayValue}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="81234567890"
          required={required}
          className="pt-4 pb-1 block w-full h-11 px-4 mt-0 bg-ui-bg-field border rounded-r-md appearance-none focus:outline-none focus:ring-0 focus:shadow-borders-interactive-with-active border-ui-border-base hover:bg-ui-bg-field-hover"
          data-testid={dataTestId}
        />
        <label className="flex items-center mx-3 px-1 transition-all absolute duration-300 top-3 left-10 -z-1 origin-0 text-ui-fg-subtle">
          {t("label")}
          {required && <span className="text-rose-500">*</span>}
        </label>
      </div>
      {touched && error && (
        <Text className="text-rose-500 txt-compact-small mt-1">{error}</Text>
      )}
      <input type="hidden" name={name} value={value} />
    </div>
  )
}

export default PhoneInput
