import { Text, clx } from "@modules/common/components/ui"
import { getConditionLabel } from "@lib/util/condition"

type ConditionBadgeProps = {
  condition: string
  className?: string
}

export default function ConditionBadge({
  condition,
  className,
}: ConditionBadgeProps) {
  return (
    <Text
      className={clx(
        "text-xs px-2 py-0.5 rounded-full bg-ui-bg-subtle text-ui-fg-subtle",
        className
      )}
    >
      {getConditionLabel(condition)}
    </Text>
  )
}
