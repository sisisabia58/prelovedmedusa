"use client"

import { createSellerProduct, uploadSellerImages } from "@lib/data/seller-portal"
import { Button } from "@modules/common/components/ui"
import Input from "@modules/common/components/input"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useRouter } from "next/navigation"
import { FormEvent, useState } from "react"

const CONDITIONS = [
  { value: "like_new", label: "Seperti baru" },
  { value: "good", label: "Baik" },
  { value: "fair", label: "Cukup" },
]

export default function ProductCreateForm() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)

    const form = event.currentTarget
    const formData = new FormData(form)
    const files = formData.getAll("images") as File[]

    const validFiles = files.filter((file) => file.size > 0)
    let imageUrls: string[] = []

    if (validFiles.length) {
      const uploadData = new FormData()
      for (const file of validFiles) {
        uploadData.append("files", file)
      }

      const uploadResult = await uploadSellerImages(uploadData)

      if (uploadResult.error) {
        setError(uploadResult.error)
        setIsSubmitting(false)
        return
      }

      imageUrls = uploadResult.files?.map((file) => file.url) ?? []
    }

    const price = Number(formData.get("price"))

    if (!price || price <= 0) {
      setError("Harga harus lebih dari 0.")
      setIsSubmitting(false)
      return
    }

    const result = await createSellerProduct({
      title: formData.get("title") as string,
      description: (formData.get("description") as string) || undefined,
      price: Math.round(price),
      condition: formData.get("condition") as string,
      age_range: (formData.get("age_range") as string) || undefined,
      imageUrls,
    })

    setIsSubmitting(false)

    if (result.error) {
      setError(result.error)
      return
    }

    router.push("../dashboard")
    router.refresh()
  }

  return (
    <form className="flex flex-col gap-y-4 w-full max-w-lg" onSubmit={handleSubmit}>
      <Input label="Judul produk" name="title" required />
      <div className="flex flex-col gap-y-2">
        <label className="text-sm text-ui-fg-base">Deskripsi</label>
        <textarea
          name="description"
          rows={4}
          className="w-full rounded-md border border-ui-border-base px-3 py-2 text-sm"
        />
      </div>
      <Input
        label="Harga (IDR)"
        name="price"
        type="number"
        min={1}
        required
      />
      <div className="flex flex-col gap-y-2">
        <label className="text-sm text-ui-fg-base">Kondisi</label>
        <select
          name="condition"
          className="h-10 rounded-md border border-ui-border-base px-3 text-sm"
          defaultValue="good"
          required
        >
          {CONDITIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      <Input
        label="Rentang usia (opsional, mis. 6-12m)"
        name="age_range"
      />
      <div className="flex flex-col gap-y-2">
        <label className="text-sm text-ui-fg-base">Foto produk</label>
        <input
          name="images"
          type="file"
          accept="image/*"
          multiple
          className="text-sm"
        />
        <p className="text-xs text-ui-fg-subtle">
          Unggah satu atau lebih foto. Gambar pertama dipakai sebagai thumbnail.
        </p>
      </div>

      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

      <div className="flex gap-3 mt-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Menyimpan..." : "Publikasikan produk"}
        </Button>
        <LocalizedClientLink
          href="../dashboard"
          className="inline-flex h-10 items-center px-4 text-sm underline"
        >
          Batal
        </LocalizedClientLink>
      </div>
    </form>
  )
}
