# Next.js storefront for Railway.
# Build context is this storefront/ directory (Railway Root Directory = storefront).
FROM node:22-slim AS base

WORKDIR /app

# Install dependencies (include devDependencies for the Next.js build)
COPY package.json package-lock.json ./
RUN npm ci

# Build — NEXT_PUBLIC_* vars must be passed as build args
ARG NEXT_PUBLIC_MEDUSA_BACKEND_URL
ARG NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY
ARG NEXT_PUBLIC_DEFAULT_REGION=dk
ARG NEXT_PUBLIC_BASE_URL

ENV NEXT_PUBLIC_MEDUSA_BACKEND_URL=$NEXT_PUBLIC_MEDUSA_BACKEND_URL
ENV NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=$NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY
ENV NEXT_PUBLIC_DEFAULT_REGION=$NEXT_PUBLIC_DEFAULT_REGION
ENV NEXT_PUBLIC_BASE_URL=$NEXT_PUBLIC_BASE_URL

COPY . .
RUN npm run build

ENV NODE_ENV=production

EXPOSE 8000

CMD ["npm", "start"]
