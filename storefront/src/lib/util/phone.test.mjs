import assert from "node:assert/strict"
import { dirname, join } from "node:path"
import { test } from "node:test"
import { fileURLToPath, pathToFileURL } from "node:url"

const __dirname = dirname(fileURLToPath(import.meta.url))

const { normalizeIndonesianPhone, isValidIndonesianPhone, validateIndonesianPhone } =
  await import(pathToFileURL(join(__dirname, "phone.ts")).href)

test("normalizeIndonesianPhone converts local format to +62", () => {
  assert.equal(normalizeIndonesianPhone("081234567890"), "+6281234567890")
  assert.equal(normalizeIndonesianPhone("81234567890"), "+6281234567890")
  assert.equal(normalizeIndonesianPhone("+6281234567890"), "+6281234567890")
  assert.equal(normalizeIndonesianPhone("6281234567890"), "+6281234567890")
})

test("normalizeIndonesianPhone strips formatting characters", () => {
  assert.equal(
    normalizeIndonesianPhone("+62 812-3456-7890"),
    "+6281234567890"
  )
  assert.equal(
    normalizeIndonesianPhone("(0812) 3456 7890"),
    "+6281234567890"
  )
})

test("normalizeIndonesianPhone returns empty for empty input", () => {
  assert.equal(normalizeIndonesianPhone(""), "")
  assert.equal(normalizeIndonesianPhone("   "), "")
})

test("isValidIndonesianPhone accepts valid mobile numbers", () => {
  assert.equal(isValidIndonesianPhone("081234567890"), true)
  assert.equal(isValidIndonesianPhone("+6281234567890"), true)
  assert.equal(isValidIndonesianPhone("08123456789"), true)
})

test("isValidIndonesianPhone rejects invalid numbers", () => {
  assert.equal(isValidIndonesianPhone(""), false)
  assert.equal(isValidIndonesianPhone("123"), false)
  assert.equal(isValidIndonesianPhone("08123"), false)
  assert.equal(isValidIndonesianPhone("+15551234567"), false)
})

test("validateIndonesianPhone returns normalized value", () => {
  const result = validateIndonesianPhone("0812-3456-7890")
  assert.equal(result.valid, true)
  assert.equal(result.normalized, "+6281234567890")
})
