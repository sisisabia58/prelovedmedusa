import { CreditCard } from "@medusajs/icons"
import Bancontact from "@modules/common/icons/bancontact"
import Ideal from "@modules/common/icons/ideal"
import PayPal from "@modules/common/icons/paypal"
import React from "react"

type PaymentTitleKey =
  | "creditCard"
  | "midtrans"
  | "manual"
  | "paypal"
  | "ideal"
  | "bancontact"

const paymentProviderConfig: Record<
  string,
  { titleKey: PaymentTitleKey; icon: React.JSX.Element }
> = {
  pp_stripe_stripe: {
    titleKey: "creditCard",
    icon: <CreditCard />,
  },
  "pp_medusa-payments_default": {
    titleKey: "creditCard",
    icon: <CreditCard />,
  },
  "pp_stripe-ideal_stripe": {
    titleKey: "ideal",
    icon: <Ideal />,
  },
  "pp_stripe-bancontact_stripe": {
    titleKey: "bancontact",
    icon: <Bancontact />,
  },
  pp_paypal_paypal: {
    titleKey: "paypal",
    icon: <PayPal />,
  },
  pp_system_default: {
    titleKey: "manual",
    icon: <CreditCard />,
  },
  pp_midtrans_midtrans: {
    titleKey: "midtrans",
    icon: <CreditCard />,
  },
}

export function getPaymentInfoMap(
  t: (key: string) => string
): Record<string, { title: string; icon: React.JSX.Element }> {
  return Object.fromEntries(
    Object.entries(paymentProviderConfig).map(([id, config]) => [
      id,
      {
        title: t(config.titleKey),
        icon: config.icon,
      },
    ])
  )
}

/** Static fallback map for components without i18n context */
export const paymentInfoMap: Record<
  string,
  { title: string; icon: React.JSX.Element }
> = {
  pp_stripe_stripe: {
    title: "Credit card",
    icon: <CreditCard />,
  },
  "pp_medusa-payments_default": {
    title: "Credit card",
    icon: <CreditCard />,
  },
  "pp_stripe-ideal_stripe": {
    title: "iDeal",
    icon: <Ideal />,
  },
  "pp_stripe-bancontact_stripe": {
    title: "Bancontact",
    icon: <Bancontact />,
  },
  pp_paypal_paypal: {
    title: "PayPal",
    icon: <PayPal />,
  },
  pp_system_default: {
    title: "Manual Payment",
    icon: <CreditCard />,
  },
  pp_midtrans_midtrans: {
    title: "Midtrans",
    icon: <CreditCard />,
  },
}

export const isStripeLike = (providerId?: string) => {
  return (
    providerId?.startsWith("pp_stripe_") || providerId?.startsWith("pp_medusa-")
  )
}

export const isPaypal = (providerId?: string) => {
  return providerId?.startsWith("pp_paypal")
}

export const isManual = (providerId?: string) => {
  return providerId?.startsWith("pp_system_default")
}

export const isMidtrans = (providerId?: string) => {
  return providerId?.startsWith("pp_midtrans")
}

export function sortPaymentMethods<T extends { id: string }>(
  methods: T[]
): T[] {
  return [...methods].sort((a, b) => {
    const aMidtrans = isMidtrans(a.id) ? 0 : 1
    const bMidtrans = isMidtrans(b.id) ? 0 : 1
    return aMidtrans - bMidtrans
  })
}

export function filterAvailablePaymentMethods<T extends { id: string }>(
  methods: T[]
): T[] {
  return methods.filter((method) => {
    if (isStripeLike(method.id)) {
      const stripeKey =
        process.env.NEXT_PUBLIC_STRIPE_KEY ||
        process.env.NEXT_PUBLIC_MEDUSA_PAYMENTS_PUBLISHABLE_KEY
      return !!stripeKey
    }
    if (isMidtrans(method.id)) {
      return !!process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY
    }
    return true
  })
}

// Add currencies that don't need to be divided by 100
export const noDivisionCurrencies = [
  "krw",
  "jpy",
  "vnd",
  "clp",
  "pyg",
  "xaf",
  "xof",
  "bif",
  "djf",
  "gnf",
  "kmf",
  "mga",
  "rwf",
  "xpf",
  "htg",
  "vuv",
  "xag",
  "xdr",
  "xau",
]
