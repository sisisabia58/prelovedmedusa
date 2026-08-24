import Image from "next/image"
import { getTranslations } from "next-intl/server"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Heading, Text } from "@modules/common/components/ui"

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1515488042361-ee00e016ddd6?w=900&auto=format"

const Hero = async () => {
  const t = await getTranslations("home")

  return (
    <section className="relative w-full overflow-hidden border-b border-ui-border-base bg-gradient-to-br from-rose-50 via-orange-50 to-amber-50">
      <div className="absolute inset-0 opacity-40 bg-[radial-gradient(circle_at_top_right,_#fecdd3_0%,_transparent_50%)]" />
      <div className="content-container relative z-10 grid grid-cols-1 small:grid-cols-2 gap-10 items-center py-16 small:py-20">
        <div className="flex flex-col gap-6 text-center small:text-left">
          <div className="flex flex-col gap-4 max-w-xl small:mx-0 mx-auto">
            <Text className="text-sm font-medium uppercase tracking-widest text-rose-700">
              {t("marketplaceLabel")}
            </Text>
            <Heading
              level="h1"
              className="text-4xl small:text-5xl leading-tight text-ui-fg-base font-normal"
            >
              {t("title")}
            </Heading>
            <Text className="text-lg text-ui-fg-subtle leading-relaxed">
              {t("subtitle")}
            </Text>
          </div>

          <div className="flex flex-col xsmall:flex-row gap-3 w-full xsmall:w-auto small:justify-start justify-center">
            <LocalizedClientLink
              href="/store"
              className="inline-flex h-12 items-center justify-center rounded-md bg-black px-8 text-white font-medium shadow-sm transition-colors hover:bg-gray-800"
            >
              {t("shopNow")}
            </LocalizedClientLink>
            <LocalizedClientLink
              href="/store?sortBy=created_at"
              className="inline-flex h-12 items-center justify-center rounded-md border-2 border-rose-200 bg-white/80 px-8 text-rose-900 font-medium backdrop-blur-sm transition-colors hover:border-rose-300 hover:bg-white"
            >
              {t("viewAllProducts")}
            </LocalizedClientLink>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md small:max-w-none aspect-[4/3] rounded-xl overflow-hidden shadow-lg ring-1 ring-rose-100">
          <Image
            src={HERO_IMAGE}
            alt={t("heroImageAlt")}
            fill
            className="object-cover"
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>
      </div>
    </section>
  )
}

export default Hero
