# Medusa v2 backend image for Railway.
# Build context is this `backend/` directory (Railway service Root Directory = backend).
FROM node:22-slim AS base

# Build tools for any native dependencies that lack prebuilt binaries.
RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 make g++ ca-certificates \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app
ENV NODE_ENV=production
RUN corepack enable

# Install dependencies (leverages the vendored Yarn 4 release + lockfile).
COPY .yarnrc.yml package.json yarn.lock ./
COPY .yarn ./.yarn
RUN yarn install --immutable

# Build the backend + admin dashboard into `.medusa/server`.
COPY . .
RUN yarn build

EXPOSE 9000

# Run migrations, then start the compiled server from `.medusa/server`
# (which resolves dependencies from the root node_modules).
CMD ["sh", "-c", "node node_modules/.bin/medusa db:migrate && cd .medusa/server && exec node /app/node_modules/.bin/medusa start"]
