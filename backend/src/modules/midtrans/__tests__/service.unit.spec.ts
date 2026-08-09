import { MidtransPaymentProvider } from "../service"

describe("MidtransPaymentProvider", () => {
  const provider = new MidtransPaymentProvider(
    { logger: { info: jest.fn(), error: jest.fn(), warn: jest.fn() } },
    {
      serverKey: "SB-Mid-server-test",
      clientKey: "SB-Mid-client-test",
      isProduction: false,
    }
  )

  it("has identifier midtrans", () => {
    expect(MidtransPaymentProvider.identifier).toBe("midtrans")
  })

  it("getPaymentStatus returns pending for pending status", async () => {
    const result = await provider.getPaymentStatus({
      data: { transaction_status: "pending" },
    } as any)
    expect(result.status).toBe("pending")
  })

  it("getPaymentStatus returns authorized for settlement", async () => {
    const result = await provider.getPaymentStatus({
      data: { transaction_status: "settlement" },
    } as any)
    expect(result.status).toBe("authorized")
  })
})
