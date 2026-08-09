import { BiteshipFulfillmentProvider } from "../service"

describe("BiteshipFulfillmentProvider", () => {
  it("has identifier biteship", () => {
    expect(BiteshipFulfillmentProvider.identifier).toBe("biteship")
  })

  it("returns courier fulfillment options", async () => {
    const provider = new BiteshipFulfillmentProvider(
      { logger: { info: jest.fn(), error: jest.fn(), warn: jest.fn() } },
      { apiKey: "test-key", originPostalCode: "12110" }
    )

    const options = await provider.getFulfillmentOptions()
    expect(options).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: "jne-reg" }),
        expect.objectContaining({ id: "jnt-ez" }),
      ])
    )
  })
})
