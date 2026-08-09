import { Heading, Text } from "@modules/common/components/ui"

const VALUE_PROPS = [
  {
    title: "Harga Hemat",
    description:
      "Barang anak berkualitas dengan harga jauh lebih terjangkau dibanding beli baru.",
    icon: "💰",
  },
  {
    title: "Ramah Lingkungan",
    description:
      "Kurangi limbah dengan memberi barang bekas kesempatan kedua yang bermakna.",
    icon: "🌱",
  },
  {
    title: "Aman & Terpercaya",
    description:
      "Pembayaran aman via Midtrans dan pengiriman terintegrasi ke seluruh Indonesia.",
    icon: "🛡️",
  },
]

export default function ValueProps() {
  return (
    <section className="bg-ui-bg-subtle border-y border-ui-border-base">
      <div className="content-container py-16 small:py-20">
        <div className="flex flex-col gap-2 mb-10 text-center">
          <Heading level="h2" className="text-2xl font-normal">
            Kenapa Preloved?
          </Heading>
          <Text className="text-ui-fg-subtle max-w-lg mx-auto">
            Marketplace preloved yang dirancang untuk keluarga Indonesia
          </Text>
        </div>

        <ul className="grid grid-cols-1 small:grid-cols-3 gap-8">
          {VALUE_PROPS.map((prop) => (
            <li
              key={prop.title}
              className="flex flex-col items-center text-center gap-3"
            >
              <span className="text-3xl" role="img" aria-hidden="true">
                {prop.icon}
              </span>
              <Heading level="h3" className="text-lg font-medium">
                {prop.title}
              </Heading>
              <Text className="text-sm text-ui-fg-subtle leading-relaxed">
                {prop.description}
              </Text>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
