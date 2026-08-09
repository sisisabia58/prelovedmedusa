"use client"

import { loadStripe } from "@stripe/stripe-js"
import React from "react"
import StripeWrapper from "./stripe-wrapper"
import MidtransWrapper from "./midtrans-wrapper"
import { HttpTypes } from "@medusajs/types"
import { isMidtrans, isStripeLike } from "@lib/constants"

type PaymentWrapperProps = {
  cart: HttpTypes.StoreCart
  children: React.ReactNode
}

const stripeKey =
  process.env.NEXT_PUBLIC_STRIPE_KEY ||
  process.env.NEXT_PUBLIC_MEDUSA_PAYMENTS_PUBLISHABLE_KEY

const medusaAccountId = process.env.NEXT_PUBLIC_MEDUSA_PAYMENTS_ACCOUNT_ID
const stripePromise = stripeKey
  ? loadStripe(
      stripeKey,
      medusaAccountId ? { stripeAccount: medusaAccountId } : undefined
    )
  : null

const midtransClientKey = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY
const midtransIsProduction =
  process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === "true"

const PaymentWrapper: React.FC<PaymentWrapperProps> = ({ cart, children }) => {
  const paymentSession = cart.payment_collection?.payment_sessions?.find(
    (s) => s.status === "pending"
  )

  if (
    isStripeLike(paymentSession?.provider_id) &&
    paymentSession &&
    stripePromise
  ) {
    return (
      <StripeWrapper
        paymentSession={paymentSession}
        stripeKey={stripeKey}
        stripePromise={stripePromise}
      >
        {children}
      </StripeWrapper>
    )
  }

  if (
    isMidtrans(paymentSession?.provider_id) &&
    paymentSession &&
    midtransClientKey
  ) {
    return (
      <MidtransWrapper
        clientKey={midtransClientKey}
        isProduction={midtransIsProduction}
      >
        {children}
      </MidtransWrapper>
    )
  }

  return <div>{children}</div>
}

export default PaymentWrapper
