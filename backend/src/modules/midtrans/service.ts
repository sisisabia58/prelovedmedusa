import {
  AbstractPaymentProvider,
  PaymentActions,
  PaymentSessionStatus,
} from "@medusajs/framework/utils"
import {
  AuthorizePaymentInput,
  AuthorizePaymentOutput,
  CancelPaymentInput,
  CancelPaymentOutput,
  CapturePaymentInput,
  CapturePaymentOutput,
  DeletePaymentInput,
  DeletePaymentOutput,
  GetPaymentStatusInput,
  GetPaymentStatusOutput,
  InitiatePaymentInput,
  InitiatePaymentOutput,
  ProviderWebhookPayload,
  RefundPaymentInput,
  RefundPaymentOutput,
  RetrievePaymentInput,
  RetrievePaymentOutput,
  UpdatePaymentInput,
  UpdatePaymentOutput,
  WebhookActionResult,
} from "@medusajs/framework/types"
// eslint-disable-next-line @typescript-eslint/no-require-imports
const midtransClient = require("midtrans-client")

type MidtransOptions = {
  serverKey: string
  clientKey: string
  isProduction: boolean
}

export class MidtransPaymentProvider extends AbstractPaymentProvider<MidtransOptions> {
  static identifier = "midtrans"

  protected snap_: InstanceType<typeof midtransClient.Snap>

  constructor(container: Record<string, unknown>, options: MidtransOptions) {
    super(container, options)
    this.snap_ = new midtransClient.Snap({
      isProduction: options.isProduction,
      serverKey: options.serverKey,
      clientKey: options.clientKey,
    })
  }

  async initiatePayment({
    amount,
    currency_code,
    data,
  }: InitiatePaymentInput): Promise<InitiatePaymentOutput> {
    const sessionId = data?.session_id as string | undefined
    const orderId = `medusa-${sessionId ?? Date.now()}`

    const transaction = await this.snap_.createTransaction({
      transaction_details: {
        order_id: orderId,
        gross_amount: Math.round(Number(amount)),
      },
      custom_field1: sessionId,
    })

    return {
      id: orderId,
      data: {
        token: transaction.token,
        redirect_url: transaction.redirect_url,
        order_id: orderId,
        session_id: sessionId,
        currency_code,
      },
    }
  }

  async authorizePayment({
    data,
  }: AuthorizePaymentInput): Promise<AuthorizePaymentOutput> {
    const status = data?.transaction_status as string | undefined

    if (status === "capture" || status === "settlement") {
      return { status: PaymentSessionStatus.AUTHORIZED, data }
    }

    if (status === "pending") {
      return { status: PaymentSessionStatus.PENDING, data }
    }

    return { status: PaymentSessionStatus.CANCELED, data }
  }

  async capturePayment({
    data,
  }: CapturePaymentInput): Promise<CapturePaymentOutput> {
    return { data }
  }

  async cancelPayment({
    data,
  }: CancelPaymentInput): Promise<CancelPaymentOutput> {
    return { data }
  }

  async deletePayment({
    data,
  }: DeletePaymentInput): Promise<DeletePaymentOutput> {
    return { data }
  }

  async getPaymentStatus({
    data,
  }: GetPaymentStatusInput): Promise<GetPaymentStatusOutput> {
    const status = data?.transaction_status as string | undefined

    if (status === "capture" || status === "settlement") {
      return { status: PaymentSessionStatus.AUTHORIZED }
    }

    if (status === "pending") {
      return { status: PaymentSessionStatus.PENDING }
    }

    return { status: PaymentSessionStatus.CANCELED }
  }

  async refundPayment({
    data,
  }: RefundPaymentInput): Promise<RefundPaymentOutput> {
    return { data }
  }

  async retrievePayment({
    data,
  }: RetrievePaymentInput): Promise<RetrievePaymentOutput> {
    return { data }
  }

  async updatePayment({
    data,
  }: UpdatePaymentInput): Promise<UpdatePaymentOutput> {
    return { data }
  }

  async getWebhookActionAndData(
    payload: ProviderWebhookPayload["payload"]
  ): Promise<WebhookActionResult> {
    const body = payload.data as Record<string, unknown>
    const sessionId =
      (body.custom_field1 as string) ||
      (typeof body.order_id === "string"
        ? body.order_id.replace(/^medusa-/, "")
        : undefined)

    if (!sessionId) {
      return { action: PaymentActions.NOT_SUPPORTED }
    }

    const status = body.transaction_status as string | undefined
    const grossAmount = Number(body.gross_amount ?? 0)

    if (status === "settlement") {
      return {
        action: PaymentActions.SUCCESSFUL,
        data: {
          session_id: sessionId,
          amount: grossAmount,
        },
      }
    }

    if (status === "capture") {
      return {
        action: PaymentActions.AUTHORIZED,
        data: {
          session_id: sessionId,
          amount: grossAmount,
        },
      }
    }

    if (status === "pending") {
      return { action: PaymentActions.PENDING }
    }

    if (status === "deny" || status === "expire") {
      return {
        action: PaymentActions.FAILED,
        data: {
          session_id: sessionId,
          amount: grossAmount,
        },
      }
    }

    if (status === "cancel") {
      return {
        action: PaymentActions.CANCELED,
        data: {
          session_id: sessionId,
          amount: grossAmount,
        },
      }
    }

    return { action: PaymentActions.NOT_SUPPORTED }
  }
}
