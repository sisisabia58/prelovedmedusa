import {
  PRELOVED_CATEGORIES,
  INDONESIA_REGION,
} from "../seed-preloved-id"

describe("seed-preloved-id constants", () => {
  it("defines Indonesia region with IDR", () => {
    expect(INDONESIA_REGION.currency_code).toBe("idr")
    expect(INDONESIA_REGION.countries).toEqual(["id"])
    expect(INDONESIA_REGION.name).toBe("Indonesia")
  })

  it("defines preloved children's categories", () => {
    expect(PRELOVED_CATEGORIES).toEqual([
      "Pakaian Anak",
      "Mainan",
      "Buku Anak",
      "Perlengkapan Bayi",
      "Sepatu & Aksesoris",
    ])
  })
})
