"use client"

import {
  getCitiesByProvince,
  getKecamatanByCity,
  hasDetailedRegionData,
  INDONESIA_PROVINCES,
} from "@lib/data/indonesia-regions"
import Input from "@modules/common/components/input"
import NativeSelect from "@modules/common/components/native-select"
import { useTranslations } from "next-intl"
import { useMemo } from "react"

type IndonesiaAddressFieldsProps = {
  prefix: "shipping_address" | "billing_address"
  formData: Record<string, string>
  onChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => void
  onProvinceChange?: (provinceName: string) => void
  onCityChange?: (cityName: string) => void
  onKecamatanChange?: (kecamatanName: string) => void
  kecamatanValue?: string
  provinceCode?: string
  cityCode?: string
  kecamatanCode?: string
  setProvinceCode?: (code: string) => void
  setCityCode?: (code: string) => void
  setKecamatanCode?: (code: string) => void
}

const IndonesiaAddressFields = ({
  prefix,
  formData,
  onChange,
  provinceCode = "",
  cityCode = "",
  kecamatanCode = "",
  setProvinceCode,
  setCityCode,
  setKecamatanCode,
}: IndonesiaAddressFieldsProps) => {
  const t = useTranslations("checkout.address")

  const cities = useMemo(
    () => (provinceCode ? getCitiesByProvince(provinceCode) : []),
    [provinceCode]
  )

  const kecamatanList = useMemo(
    () => (cityCode ? getKecamatanByCity(cityCode) : []),
    [cityCode]
  )

  const showDetailedFields =
    provinceCode && hasDetailedRegionData(provinceCode)

  const handleProvinceSelect = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const code = e.target.value
    const province = INDONESIA_PROVINCES.find((p) => p.code === code)

    setProvinceCode?.(code)
    setCityCode?.("")
    setKecamatanCode?.("")

    onChange({
      target: {
        name: `${prefix}.province`,
        value: province?.name || "",
      },
    } as React.ChangeEvent<HTMLInputElement>)

    onChange({
      target: {
        name: `${prefix}.city`,
        value: "",
      },
    } as React.ChangeEvent<HTMLInputElement>)
  }

  const handleCitySelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const code = e.target.value
    const city = cities.find((c) => c.code === code)

    setCityCode?.(code)
    setKecamatanCode?.("")

    onChange({
      target: {
        name: `${prefix}.city`,
        value: city?.name || "",
      },
    } as React.ChangeEvent<HTMLInputElement>)
  }

  const handleKecamatanSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const code = e.target.value
    const kecamatan = kecamatanList.find((k) => k.code === code)

    setKecamatanCode?.(code)

    onChange({
      target: {
        name: `${prefix}.address_2`,
        value: kecamatan?.name || "",
      },
    } as React.ChangeEvent<HTMLInputElement>)
  }

  return (
    <>
      <div className="col-span-2">
        <label className="mb-2 block txt-compact-medium-plus text-ui-fg-base">
          {t("province")}
          <span className="text-rose-500">*</span>
        </label>
        <NativeSelect
          name={`${prefix}.province_select`}
          value={provinceCode}
          onChange={handleProvinceSelect}
          placeholder={t("selectProvince")}
          required
          data-testid={`${prefix}-province-select`}
        >
          {INDONESIA_PROVINCES.map((province) => (
            <option key={province.code} value={province.code}>
              {province.name}
            </option>
          ))}
        </NativeSelect>
        <input
          type="hidden"
          name={`${prefix}.province`}
          value={formData[`${prefix}.province`] || ""}
        />
      </div>

      {showDetailedFields ? (
        <>
          <div className="col-span-2">
            <label className="mb-2 block txt-compact-medium-plus text-ui-fg-base">
              {t("city")}
              <span className="text-rose-500">*</span>
            </label>
            <NativeSelect
              name={`${prefix}.city_select`}
              value={cityCode}
              onChange={handleCitySelect}
              placeholder={t("selectCity")}
              required
              disabled={!provinceCode}
              data-testid={`${prefix}-city-select`}
            >
              {cities.map((city) => (
                <option key={city.code} value={city.code}>
                  {city.name}
                </option>
              ))}
            </NativeSelect>
            <input
              type="hidden"
              name={`${prefix}.city`}
              value={formData[`${prefix}.city`] || ""}
            />
          </div>

          {kecamatanList.length > 0 && (
            <div className="col-span-2">
              <label className="mb-2 block txt-compact-medium-plus text-ui-fg-base">
                {t("kecamatan")}
                <span className="text-rose-500">*</span>
              </label>
              <NativeSelect
                name={`${prefix}.kecamatan_select`}
                value={kecamatanCode}
                onChange={handleKecamatanSelect}
                placeholder={t("selectKecamatan")}
                required
                disabled={!cityCode}
                data-testid={`${prefix}-kecamatan-select`}
              >
                {kecamatanList.map((kecamatan) => (
                  <option key={kecamatan.code} value={kecamatan.code}>
                    {kecamatan.name}
                  </option>
                ))}
              </NativeSelect>
              <input
                type="hidden"
                name={`${prefix}.address_2`}
                value={formData[`${prefix}.address_2`] || ""}
              />
            </div>
          )}
        </>
      ) : (
        provinceCode && (
          <Input
            label={t("city")}
            name={`${prefix}.city`}
            autoComplete="address-level2"
            value={formData[`${prefix}.city`] || ""}
            onChange={onChange}
            required
            data-testid={`${prefix}-city-input`}
          />
        )
      )}

      <Input
        label={t("streetAddress")}
        name={`${prefix}.address_1`}
        autoComplete="address-line1"
        value={formData[`${prefix}.address_1`] || ""}
        onChange={onChange}
        required
        data-testid={`${prefix}-street-input`}
      />
      <Input
        label={t("postalCode")}
        name={`${prefix}.postal_code`}
        autoComplete="postal-code"
        value={formData[`${prefix}.postal_code`] || ""}
        onChange={onChange}
        required
        data-testid={`${prefix}-postal-code-input`}
      />
    </>
  )
}

export default IndonesiaAddressFields
