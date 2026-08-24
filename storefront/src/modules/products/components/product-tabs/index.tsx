"use client"

import { useTranslations } from "next-intl"

import FastDelivery from "@modules/common/icons/fast-delivery"
import Refresh from "@modules/common/icons/refresh"

import Accordion from "./accordion"
import { HttpTypes } from "@medusajs/types"
import ConditionBadge from "@modules/products/components/condition-badge"

type ProductTabsProps = {
  product: HttpTypes.StoreProduct
}

const ProductTabs = ({ product }: ProductTabsProps) => {
  const t = useTranslations("product")

  const tabs = [
    {
      label: t("productInformation"),
      component: <ProductInfoTab product={product} />,
    },
    {
      label: t("shippingReturns"),
      component: <ShippingInfoTab />,
    },
  ]

  return (
    <div className="w-full">
      <Accordion type="multiple">
        {tabs.map((tab, i) => (
          <Accordion.Item
            key={i}
            title={tab.label}
            headingSize="medium"
            value={tab.label}
          >
            {tab.component}
          </Accordion.Item>
        ))}
      </Accordion>
    </div>
  )
}

const ProductInfoTab = ({ product }: ProductTabsProps) => {
  const t = useTranslations("product")
  const condition =
    typeof product.metadata?.condition === "string"
      ? product.metadata.condition
      : null
  const ageRange =
    typeof product.metadata?.age_range === "string"
      ? product.metadata.age_range
      : null

  return (
    <div className="text-small-regular py-8">
      <div className="grid grid-cols-2 gap-x-8">
        <div className="flex flex-col gap-y-4">
          {condition && (
            <div>
              <span className="font-semibold">{t("condition")}</span>
              <p>
                <ConditionBadge condition={condition} className="inline-flex" />
              </p>
            </div>
          )}
          {ageRange && (
            <div>
              <span className="font-semibold">{t("ageRange")}</span>
              <p>{ageRange}</p>
            </div>
          )}
          <div>
            <span className="font-semibold">{t("material")}</span>
            <p>{product.material ? product.material : "-"}</p>
          </div>
          <div>
            <span className="font-semibold">{t("countryOfOrigin")}</span>
            <p>{product.origin_country ? product.origin_country : "-"}</p>
          </div>
          <div>
            <span className="font-semibold">{t("type")}</span>
            <p>{product.type ? product.type.value : "-"}</p>
          </div>
        </div>
        <div className="flex flex-col gap-y-4">
          <div>
            <span className="font-semibold">{t("weight")}</span>
            <p>{product.weight ? `${product.weight} g` : "-"}</p>
          </div>
          <div>
            <span className="font-semibold">{t("dimensions")}</span>
            <p>
              {product.length && product.width && product.height
                ? `${product.length}L x ${product.width}W x ${product.height}H`
                : "-"}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

const ShippingInfoTab = () => {
  const t = useTranslations("product")

  return (
    <div className="text-small-regular py-8">
      <div className="grid grid-cols-1 gap-y-8">
        <div className="flex items-start gap-x-2">
          <FastDelivery />
          <div>
            <span className="font-semibold">{t("shippingTitle")}</span>
            <p className="max-w-sm">{t("shippingDescription")}</p>
          </div>
        </div>
        <div className="flex items-start gap-x-2">
          <Refresh />
          <div>
            <span className="font-semibold">{t("returnsTitle")}</span>
            <p className="max-w-sm">{t("returnsDescription")}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductTabs
