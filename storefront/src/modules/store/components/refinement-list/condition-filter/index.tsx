"use client"

import clsx from "clsx"
import { useTranslations } from "next-intl"

import { Text } from "@modules/common/components/ui"
import {
  CONDITION_OPTIONS,
  ConditionFilter,
} from "@lib/util/condition"

type ConditionFilterProps = {
  selectedConditions: ConditionFilter
  setConditions: (conditions: ConditionFilter) => void
}

export default function ConditionFilterList({
  selectedConditions,
  setConditions,
}: ConditionFilterProps) {
  const t = useTranslations("store")

  const toggleCondition = (value: string) => {
    if (selectedConditions.includes(value)) {
      setConditions(selectedConditions.filter((item) => item !== value))
      return
    }

    setConditions([...selectedConditions, value])
  }

  return (
    <div className="flex flex-col gap-y-4">
      <Text className="txt-compact-small-plus text-ui-fg-muted">
        {t("condition")}
      </Text>
      <div className="flex flex-wrap gap-2">
        {CONDITION_OPTIONS.map((option) => {
          const isSelected = selectedConditions.includes(option.value)

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => toggleCondition(option.value)}
              className={clsx(
                "border-ui-border-base border text-small-regular h-10 rounded-rounded px-3 flex items-center transition-colors duration-150",
                {
                  "border-ui-border-interactive text-ui-fg-base": isSelected,
                  "text-ui-fg-muted hover:text-ui-fg-base": !isSelected,
                }
              )}
              aria-pressed={isSelected}
            >
              {t(`conditions.${option.value}`)}
            </button>
          )
        })}
      </div>
    </div>
  )
}
