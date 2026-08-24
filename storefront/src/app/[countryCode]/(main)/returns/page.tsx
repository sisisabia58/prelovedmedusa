import { Heading, Text } from "@modules/common/components/ui"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("support.returns")

  return {
    title: t("title"),
    description: t("metaDescription"),
  }
}

export default async function ReturnsPage() {
  const t = await getTranslations("support.returns")

  const faqItems = [
    {
      question: t("faqShippingQuestion"),
      answer: t("faqShippingAnswer"),
    },
    {
      question: t("faqPaymentQuestion"),
      answer: t("faqPaymentAnswer"),
    },
    {
      question: t("faqContactQuestion"),
      answer: t("faqContactAnswer"),
    },
  ]

  return (
    <div className="content-container py-12">
      <div className="max-w-2xl mx-auto flex flex-col gap-y-8">
        <Heading level="h1" className="text-3xl-semi">
          {t("heading")}
        </Heading>

        <section className="flex flex-col gap-y-3">
          <Heading level="h2" className="text-xl-semi">
            {t("returnsHeading")}
          </Heading>
          <Text className="text-ui-fg-subtle text-base-regular">
            {t("returnsBody")}
          </Text>
        </section>

        <section className="flex flex-col gap-y-4">
          <Heading level="h2" className="text-xl-semi">
            {t("faqHeading")}
          </Heading>
          <div className="flex flex-col gap-y-6">
            {faqItems.map((item) => (
              <div key={item.question} className="flex flex-col gap-y-2">
                <Text className="txt-medium-plus text-ui-fg-base">
                  {item.question}
                </Text>
                <Text className="text-ui-fg-subtle text-base-regular">
                  {item.answer}
                </Text>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
