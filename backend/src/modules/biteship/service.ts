import { AbstractFulfillmentProviderService } from "@medusajs/framework/utils"
import {
  CalculatedShippingOptionPrice,
  CalculateShippingOptionPriceContext,
  CreateFulfillmentResult,
  CreateShippingOptionDTO,
  FulfillmentOption,
  ValidateFulfillmentDataContext,
} from "@medusajs/framework/types"

type BiteshipOptions = {
  apiKey: string
  originPostalCode: string
}

type BiteshipRate = {
  courier_code: string
  courier_service_code: string
  price: number
}

type BiteshipRatesResponse = {
  pricing?: BiteshipRate[]
}

const COURIER_OPTIONS: FulfillmentOption[] = [
  { id: "jne-reg", name: "JNE Reguler" },
  { id: "jnt-ez", name: "J&T Express" },
]

export class BiteshipFulfillmentProvider extends AbstractFulfillmentProviderService {
  static identifier = "biteship"

  protected options_: BiteshipOptions

  constructor(
    container: Record<string, unknown>,
    options: BiteshipOptions
  ) {
    super()
    this.options_ = options
  }

  async getFulfillmentOptions(): Promise<FulfillmentOption[]> {
    return COURIER_OPTIONS
  }

  async validateFulfillmentData(
    _optionData: Record<string, unknown>,
    data: Record<string, unknown>,
    _context: ValidateFulfillmentDataContext
  ): Promise<Record<string, unknown>> {
    return data
  }

  async validateOption(_data: Record<string, unknown>): Promise<boolean> {
    return true
  }

  async canCalculate(_data: CreateShippingOptionDTO): Promise<boolean> {
    return true
  }

  async calculatePrice(
    optionData: Record<string, unknown>,
    _data: Record<string, unknown>,
    context: CalculateShippingOptionPriceContext
  ): Promise<CalculatedShippingOptionPrice> {
    const destinationPostalCode = context.shipping_address?.postal_code

    if (!destinationPostalCode) {
      throw new Error("Shipping address postal code is required for Biteship rates")
    }

    const courierId = optionData.id as string
    const [courierCode, serviceCode] = this.parseCourierId(courierId)

    const response = await fetch("https://api.biteship.com/v1/rates/couriers", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.options_.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        origin_postal_code: this.options_.originPostalCode,
        destination_postal_code: destinationPostalCode,
        couriers: courierCode,
        items: [
          {
            name: "Package",
            quantity: 1,
            weight: 1000,
            value: 100000,
          },
        ],
      }),
    })

    if (!response.ok) {
      throw new Error(`Biteship rates request failed: ${response.status}`)
    }

    const result = (await response.json()) as BiteshipRatesResponse
    const rate = result.pricing?.find(
      (entry) =>
        entry.courier_code === courierCode &&
        entry.courier_service_code === serviceCode
    )

    if (!rate) {
      throw new Error(`No Biteship rate found for ${courierId}`)
    }

    return {
      calculated_amount: rate.price,
      is_calculated_price_tax_inclusive: false,
    }
  }

  async createFulfillment(): Promise<CreateFulfillmentResult> {
    return {
      data: {},
      labels: [],
    }
  }

  async cancelFulfillment(): Promise<Record<string, unknown>> {
    return {}
  }

  async createReturnFulfillment(): Promise<CreateFulfillmentResult> {
    return {
      data: {},
      labels: [],
    }
  }

  protected parseCourierId(courierId: string): [string, string] {
    const mapping: Record<string, [string, string]> = {
      "jne-reg": ["jne", "reg"],
      "jnt-ez": ["jnt", "ez"],
    }

    const codes = mapping[courierId]

    if (!codes) {
      throw new Error(`Unsupported Biteship courier option: ${courierId}`)
    }

    return codes
  }
}
