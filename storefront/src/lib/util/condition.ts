export const CONDITION_QUERY_KEY = "condition"

export type ConditionFilter = string[]

export const CONDITION_OPTIONS = [
  { value: "like_new", label: "Like New" },
  { value: "good", label: "Good" },
  { value: "fair", label: "Fair" },
  { value: "new", label: "New" },
] as const

const CONDITION_LABELS: Record<string, string> = {
  new: "New",
  like_new: "Like New",
  good: "Good",
  fair: "Fair",
}

export const getConditionLabel = (condition: string): string => {
  return CONDITION_LABELS[condition] ?? condition
}

export const parseConditionFilters = (
  searchParams: URLSearchParams | Record<string, string | string[] | undefined>
): ConditionFilter => {
  if (typeof (searchParams as URLSearchParams).getAll === "function") {
    const values = (searchParams as URLSearchParams).getAll(
      CONDITION_QUERY_KEY
    )
    return Array.from(new Set(values.filter(Boolean)))
  }

  const paramValue = (
    searchParams as Record<string, string | string[] | undefined>
  )[CONDITION_QUERY_KEY]

  if (Array.isArray(paramValue)) {
    return Array.from(new Set(paramValue.filter(Boolean)))
  }

  if (typeof paramValue === "string" && paramValue.length > 0) {
    return paramValue.split(",").filter(Boolean)
  }

  return []
}

export const filterProductsByCondition = <
  T extends { metadata?: Record<string, unknown> | null }
>(
  products: T[],
  conditions: ConditionFilter
): T[] => {
  if (!conditions.length) {
    return products
  }

  return products.filter((product) => {
    const condition = product.metadata?.condition

    return (
      typeof condition === "string" && conditions.includes(condition)
    )
  })
}
