import { loadEnv, defineConfig, Modules } from '@medusajs/framework/utils'

loadEnv(process.env.NODE_ENV || 'development', process.cwd())

const REDIS_URL = process.env.REDIS_URL

// When a Redis instance is available (e.g. the Railway Redis service), use the
// Redis-backed cache, event bus and workflow engine. Otherwise fall back to the
// in-memory implementations so local development works without Redis.
const redisModules = REDIS_URL
  ? [
      {
        key: Modules.CACHE,
        resolve: '@medusajs/cache-redis',
        options: { redisUrl: REDIS_URL },
      },
      {
        key: Modules.EVENT_BUS,
        resolve: '@medusajs/event-bus-redis',
        options: { redisUrl: REDIS_URL },
      },
      {
        key: Modules.WORKFLOW_ENGINE,
        resolve: '@medusajs/workflow-engine-redis',
        options: {
          redis: { redisUrl: REDIS_URL },
        },
      },
    ]
  : []

const paymentModule = {
  resolve: "@medusajs/medusa/payment",
  options: {
    providers: [
      {
        resolve: "./src/modules/midtrans",
        id: "midtrans",
        options: {
          serverKey: process.env.MIDTRANS_SERVER_KEY!,
          clientKey: process.env.MIDTRANS_CLIENT_KEY!,
          isProduction: process.env.MIDTRANS_IS_PRODUCTION === "true",
        },
      },
    ],
  },
}

const fulfillmentModule = {
  resolve: "@medusajs/medusa/fulfillment",
  options: {
    providers: [
      {
        resolve: "./src/modules/biteship",
        id: "biteship",
        options: {
          apiKey: process.env.BITESHIP_API_KEY!,
          originPostalCode: process.env.BITESHIP_ORIGIN_POSTAL_CODE || "12110",
        },
      },
    ],
  },
}

const fileModule = {
  resolve: "@medusajs/medusa/file",
  options: {
    providers: process.env.R2_BUCKET
      ? [
          {
            resolve: "@medusajs/medusa/file-s3",
            id: "s3",
            options: {
              file_url: process.env.R2_PUBLIC_URL,
              access_key_id: process.env.R2_ACCESS_KEY_ID,
              secret_access_key: process.env.R2_SECRET_ACCESS_KEY,
              region: "auto",
              bucket: process.env.R2_BUCKET,
              endpoint: process.env.R2_ENDPOINT,
              // R2 does not support S3 ACL headers; public access is via custom domain
              acl: false,
            },
          },
        ]
      : [
          {
            resolve: "@medusajs/medusa/file-local",
            id: "local",
          },
        ],
  },
}

module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    redisUrl: REDIS_URL,
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET || 'supersecret',
      cookieSecret: process.env.COOKIE_SECRET || 'supersecret',
    },
  },
  modules: [
    ...redisModules,
    { resolve: "./src/modules/seller" },
    fileModule,
    paymentModule,
    fulfillmentModule,
  ],
})
