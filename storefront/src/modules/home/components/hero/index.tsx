import { Heading } from "@modules/common/components/ui"

const Hero = () => {
  return (
    <div className="h-[75vh] w-full border-b border-ui-border-base relative bg-ui-bg-subtle">
      <div className="absolute inset-0 z-10 flex flex-col justify-center items-center text-center small:p-32 gap-6">
        <Heading
          level="h1"
          className="text-4xl leading-tight text-ui-fg-base font-normal"
        >
          Preloved
        </Heading>
        <Heading
          level="h2"
          className="text-xl leading-8 text-ui-fg-subtle font-normal max-w-lg"
        >
          Barang anak berkualitas, harga bersahabat. Beli dan jual preloved
          dengan aman.
        </Heading>
      </div>
    </div>
  )
}

export default Hero
