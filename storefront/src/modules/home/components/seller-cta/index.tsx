import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Heading, Text } from "@modules/common/components/ui"

export default function SellerCta() {
  return (
    <section className="content-container py-16 small:py-20">
      <div className="rounded-2xl bg-gradient-to-r from-rose-100 to-orange-100 border border-rose-200/60 px-8 py-12 small:px-16 small:py-14 flex flex-col small:flex-row items-center justify-between gap-8">
        <div className="flex flex-col gap-3 text-center small:text-left max-w-xl">
          <Heading level="h2" className="text-2xl font-normal">
            Punya Barang Anak yang Tidak Terpakai?
          </Heading>
          <Text className="text-ui-fg-subtle leading-relaxed">
            Jadikan barang bekas si kecil bernilai lagi. Daftar sebagai penjual
            dan mulai listing produk preloved Anda hari ini.
          </Text>
        </div>
        <LocalizedClientLink
          href="/seller/register"
          className="inline-flex h-12 shrink-0 items-center justify-center rounded-md bg-black px-8 text-white font-medium transition-colors hover:bg-gray-800"
        >
          Mulai Jual
        </LocalizedClientLink>
      </div>
    </section>
  )
}
