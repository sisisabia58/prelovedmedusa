"use client"

import { useTranslations } from "next-intl"

import { Text, clx } from "@modules/common/components/ui"

type ConditionBadgeProps = {
  condition: string
  className?: string
}

const CONDITION_VALUES = ["new", "like_new", "good", "fair"] as const

type ConditionValue = (typeof CONDITION_VALUES)[number]

const isConditionValue = (value: string): value is ConditionValue =>
  CONDITION_VALUES.includes(value as ConditionValue)

export default function ConditionBadge({
  condition,
  className,
}: ConditionBadgeProps) {
  const t = useTranslations("store.conditions")

  return (
    <Text
      className={clx(
        "text-xs px-2 py-0.5 rounded-full bg-ui-bg-subtle text-ui-fg-subtle",
        className
      )}
    >
      {isConditionValue(condition) ? t(condition) : condition}
    </Text>
  )
}
