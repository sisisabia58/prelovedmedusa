export async function verifyBackendConnection(env = process.env) {
  const backendUrl = env.NEXT_PUBLIC_MEDUSA_BACKEND_URL
  const publishableKey = env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY

  if (!backendUrl) {
    throw new Error("NEXT_PUBLIC_MEDUSA_BACKEND_URL is required")
  }

  if (!publishableKey) {
    throw new Error("NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY is required")
  }

  const healthRes = await fetch(`${backendUrl}/health`)
  if (!healthRes.ok) {
    throw new Error(`Backend health check failed: ${healthRes.status}`)
  }

  const regionsRes = await fetch(`${backendUrl}/store/regions`, {
    headers: {
      "x-publishable-api-key": publishableKey,
    },
  })

  if (!regionsRes.ok) {
    const body = await regionsRes.text()
    throw new Error(
      `Store API /store/regions failed: ${regionsRes.status} ${body}`
    )
  }

  const { regions } = await regionsRes.json()
  return { regions: regions?.length ?? 0 }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  verifyBackendConnection()
    .then((result) => {
      console.log(`Backend OK — ${result.regions} region(s) found`)
    })
    .catch((err) => {
      console.error(err.message)
      process.exit(1)
    })
}
