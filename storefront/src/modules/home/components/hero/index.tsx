import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Heading, Text } from "@modules/common/components/ui"

const Hero = () => {
  return (
    <section className="relative w-full overflow-hidden border-b border-ui-border-base bg-gradient-to-br from-rose-50 via-orange-50 to-amber-50">
      <div className="absolute inset-0 opacity-40 bg-[radial-gradient(circle_at_top_right,_#fecdd3_0%,_transparent_50%)]" />
      <div className="content-container relative z-10 flex flex-col items-center justify-center gap-8 py-20 small:py-28 text-center">
        <div className="flex flex-col gap-4 max-w-2xl">
          <Text className="text-sm font-medium uppercase tracking-widest text-rose-700">
            Marketplace Indonesia
          </Text>
          <Heading
            level="h1"
            className="text-4xl small:text-5xl leading-tight text-ui-fg-base font-normal"
          >
            Barang Anak Preloved Berkualitas
          </Heading>
          <Text className="text-lg text-ui-fg-subtle leading-relaxed">
            Beli dan jual pakaian, mainan, dan perlengkapan bayi bekas dengan
            harga bersahabat. Hemat, ramah lingkungan, dan terpercaya.
          </Text>
        </div>

        <div className="flex flex-col xsmall:flex-row gap-3 w-full xsmall:w-auto">
          <LocalizedClientLink
            href="/store"
            className="inline-flex h-12 items-center justify-center rounded-md bg-black px-8 text-white font-medium transition-colors hover:bg-gray-800"
          >
            Belanja Sekarang
          </LocalizedClientLink>
          <LocalizedClientLink
            href="/store"
            className="inline-flex h-12 items-center justify-center rounded-md border border-gray-200 bg-white px-8 text-black font-medium transition-colors hover:bg-gray-50"
          >
            Lihat Semua Produk
          </LocalizedClientLink>
        </div>
      </div>
    </section>
  )
}

export default Hero
