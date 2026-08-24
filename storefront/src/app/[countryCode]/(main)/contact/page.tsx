import { Heading, Text } from "@modules/common/components/ui"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("support.contact")

  return {
    title: t("title"),
    description: t("metaDescription"),
  }
}

export default async function ContactPage() {
  const t = await getTranslations("support.contact")

  return (
    <div className="content-container py-12">
      <div className="max-w-2xl mx-auto flex flex-col gap-y-6">
        <Heading level="h1" className="text-3xl-semi">
          {t("heading")}
        </Heading>
        <Text className="text-ui-fg-subtle text-base-regular">{t("intro")}</Text>
        <div className="flex flex-col gap-y-4">
          <div>
            <Text className="txt-medium-plus text-ui-fg-base">
              {t("emailLabel")}
            </Text>
            <Text className="text-ui-fg-subtle">
              <a
                href={`mailto:${t("email")}`}
                className="text-ui-fg-interactive hover:underline"
              >
                {t("email")}
              </a>
            </Text>
          </div>
          <div>
            <Text className="txt-medium-plus text-ui-fg-base">
              {t("hoursLabel")}
            </Text>
            <Text className="text-ui-fg-subtle">{t("hours")}</Text>
          </div>
        </div>
      </div>
    </div>
  )
}
