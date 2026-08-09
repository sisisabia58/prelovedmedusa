import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

export const INDONESIA_REGION = {
  name: "Indonesia",
  currency_code: "idr",
  countries: ["id"] as string[],
}

export const PRELOVED_CATEGORIES = [
  "Pakaian Anak",
  "Mainan",
  "Buku Anak",
  "Perlengkapan Bayi",
  "Sepatu & Aksesoris",
]

export default async function seedPrelovedIndonesiaData({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  logger.info("seed-preloved-id: stub — implement in Task 2")
}
