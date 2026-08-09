import { test } from "node:test"
import assert from "node:assert/strict"
import { verifyBackendConnection } from "./verify-backend-connection.mjs"

test("verifyBackendConnection rejects when publishable key is missing", async () => {
  const env = {
    NEXT_PUBLIC_MEDUSA_BACKEND_URL: "http://localhost:9000",
    NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY: "",
  }

  await assert.rejects(
    () => verifyBackendConnection(env),
    /NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY/
  )
})

test("verifyBackendConnection rejects when backend URL is missing", async () => {
  const env = {
    NEXT_PUBLIC_MEDUSA_BACKEND_URL: "",
    NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY: "pk_test",
  }

  await assert.rejects(
    () => verifyBackendConnection(env),
    /NEXT_PUBLIC_MEDUSA_BACKEND_URL/
  )
})

test("verifyBackendConnection returns region count on success", async () => {
  const backendUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL
  const publishableKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY

  if (!backendUrl || !publishableKey) {
    console.log("Skipping integration test — set NEXT_PUBLIC_MEDUSA_* env vars to run")
    return
  }

  const result = await verifyBackendConnection({
    NEXT_PUBLIC_MEDUSA_BACKEND_URL: backendUrl,
    NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY: publishableKey,
  })

  assert.ok(result.regions >= 0)
})
