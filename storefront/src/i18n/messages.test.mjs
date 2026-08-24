import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"

const __dirname = dirname(fileURLToPath(import.meta.url))
const storefrontRoot = join(__dirname, "..", "..")

const locales = ["id", "en"]
const namespaces = [
  "common",
  "nav",
  "home",
  "store",
  "product",
  "cart",
  "checkout",
  "order",
  "support",
  "account",
  "footer",
]

test("message catalogs include required namespaces for each locale", () => {
  for (const locale of locales) {
    const filePath = join(storefrontRoot, "messages", `${locale}.json`)
    const messages = JSON.parse(readFileSync(filePath, "utf8"))

    for (const namespace of namespaces) {
      assert.ok(
        messages[namespace],
        `missing namespace "${namespace}" in ${locale}.json`
      )
      assert.equal(typeof messages[namespace], "object")
    }
  }
})

test("Indonesian and English catalogs share the same keys", () => {
  const idMessages = JSON.parse(
    readFileSync(join(storefrontRoot, "messages", "id.json"), "utf8")
  )
  const enMessages = JSON.parse(
    readFileSync(join(storefrontRoot, "messages", "en.json"), "utf8")
  )

  const collectKeys = (obj, prefix = "") =>
    Object.entries(obj).flatMap(([key, value]) => {
      const path = prefix ? `${prefix}.${key}` : key
      return typeof value === "object" && value !== null
        ? collectKeys(value, path)
        : [path]
    })

  const idKeys = collectKeys(idMessages).sort()
  const enKeys = collectKeys(enMessages).sort()

  assert.deepEqual(idKeys, enKeys)
})
