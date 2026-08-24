import {
  getCityByName,
  getProvinceByName,
  INDONESIA_KECAMATAN,
} from "@lib/data/indonesia-regions"
import { HttpTypes } from "@medusajs/types"
import Input from "@modules/common/components/input"
import { useTranslations } from "next-intl"
import React, { useEffect, useState } from "react"
import CountrySelect from "../country-select"
import IndonesiaAddressFields from "../indonesia-address-fields"
import PhoneInput from "../phone-input"

const BillingAddress = ({ cart }: { cart: HttpTypes.StoreCart | null }) => {
  const t = useTranslations("checkout.address")

  const [formData, setFormData] = useState<Record<string, string>>({
    "billing_address.first_name": cart?.billing_address?.first_name || "",
    "billing_address.last_name": cart?.billing_address?.last_name || "",
    "billing_address.address_1": cart?.billing_address?.address_1 || "",
    "billing_address.address_2": cart?.billing_address?.address_2 || "",
    "billing_address.company": cart?.billing_address?.company || "",
    "billing_address.postal_code": cart?.billing_address?.postal_code || "",
    "billing_address.city": cart?.billing_address?.city || "",
    "billing_address.country_code": cart?.billing_address?.country_code || "",
    "billing_address.province": cart?.billing_address?.province || "",
    "billing_address.phone": cart?.billing_address?.phone || "",
  })

  const [provinceCode, setProvinceCode] = useState("")
  const [cityCode, setCityCode] = useState("")
  const [kecamatanCode, setKecamatanCode] = useState("")

  const isIndonesia =
    formData["billing_address.country_code"]?.toLowerCase() === "id"

  useEffect(() => {
    if (!cart?.billing_address) {
      return
    }

    const address = cart.billing_address
    if (address.country_code?.toLowerCase() !== "id") {
      return
    }

    const province = getProvinceByName(address.province || "")
    setProvinceCode(province?.code || "")

    const city = getCityByName(address.city || "", province?.code)
    setCityCode(city?.code || "")

    const kecamatan = INDONESIA_KECAMATAN.find(
      (k) =>
        k.cityCode === city?.code &&
        k.name.toLowerCase() === (address.address_2 || "").toLowerCase()
    )
    setKecamatanCode(kecamatan?.code || "")
  }, [cart?.billing_address])

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLInputElement | HTMLSelectElement
    >
  ) => {
    const updated = {
      ...formData,
      [e.target.name]: e.target.value,
    }
    setFormData(updated)

    if (e.target.name === "billing_address.country_code") {
      if (e.target.value.toLowerCase() !== "id") {
        setProvinceCode("")
        setCityCode("")
        setKecamatanCode("")
      }
    }
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-4">
        <Input
          label={t("firstName")}
          name="billing_address.first_name"
          autoComplete="given-name"
          value={formData["billing_address.first_name"]}
          onChange={handleChange}
          required
          data-testid="billing-first-name-input"
        />
        <Input
          label={t("lastName")}
          name="billing_address.last_name"
          autoComplete="family-name"
          value={formData["billing_address.last_name"]}
          onChange={handleChange}
          required
          data-testid="billing-last-name-input"
        />
        <Input
          label={t("company")}
          name="billing_address.company"
          value={formData["billing_address.company"]}
          onChange={handleChange}
          autoComplete="organization"
          data-testid="billing-company-input"
        />
        <CountrySelect
          name="billing_address.country_code"
          autoComplete="country"
          region={cart?.region}
          value={formData["billing_address.country_code"]}
          onChange={handleChange}
          placeholder={t("country")}
          required
          data-testid="billing-country-select"
        />

        {isIndonesia ? (
          <IndonesiaAddressFields
            prefix="billing_address"
            formData={formData}
            onChange={handleChange}
            provinceCode={provinceCode}
            cityCode={cityCode}
            kecamatanCode={kecamatanCode}
            setProvinceCode={setProvinceCode}
            setCityCode={setCityCode}
            setKecamatanCode={setKecamatanCode}
          />
        ) : (
          <>
            <Input
              label={t("address")}
              name="billing_address.address_1"
              autoComplete="address-line1"
              value={formData["billing_address.address_1"]}
              onChange={handleChange}
              required
              data-testid="billing-address-input"
            />
            <Input
              label={t("postalCode")}
              name="billing_address.postal_code"
              autoComplete="postal-code"
              value={formData["billing_address.postal_code"]}
              onChange={handleChange}
              required
              data-testid="billing-postal-input"
            />
            <Input
              label={t("city")}
              name="billing_address.city"
              autoComplete="address-level2"
              value={formData["billing_address.city"]}
              onChange={handleChange}
            />
            <Input
              label={t("stateProvince")}
              name="billing_address.province"
              autoComplete="address-level1"
              value={formData["billing_address.province"]}
              onChange={handleChange}
              data-testid="billing-province-input"
            />
          </>
        )}

        {isIndonesia ? (
          <PhoneInput
            name="billing_address.phone"
            value={formData["billing_address.phone"]}
            onChange={handleChange}
            data-testid="billing-phone-input"
          />
        ) : (
          <Input
            label={t("phone")}
            name="billing_address.phone"
            autoComplete="tel"
            value={formData["billing_address.phone"]}
            onChange={handleChange}
            data-testid="billing-phone-input"
          />
        )}
      </div>
    </>
  )
}

export default BillingAddress
