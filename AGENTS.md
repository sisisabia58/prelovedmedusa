# AGENTS.md

General build, test, code-style, and architecture guidance for this monorepo lives in [`CLAUDE.md`](CLAUDE.md). Read it first. The section below only captures non-obvious, environment-specific caveats for Cursor Cloud agents.

## Cursor Cloud specific instructions

### Services (start these before running integration tests or a dev server)

PostgreSQL and Redis are installed at the system level (via `apt`) but are NOT auto-started on VM boot. Start them at the beginning of a session:

```bash
sudo pg_ctlcluster 16 main start
sudo redis-server --daemonize yes
```

- PostgreSQL is configured with `trust` auth for local connections. Integration tests read `integration-tests/.env.test`, which defaults to `DB_HOST=localhost`, `DB_USERNAME=postgres`, and an empty password — so no password is needed. If you provision your own database, connect with `postgres://postgres@localhost/<db>`.
- Redis is optional. The default dev/test module config uses in-memory event bus / workflow engine / cache, so Redis is only needed for the `*-redis` providers.

### Build is required before running or testing

The packages are consumed from their compiled `dist/` output, so you must build after installing (and after changing package source):

```bash
yarn install   # done automatically by the environment update script
yarn build     # NOT part of the update script; run it yourself (~3-4 min cold, cached by turbo after)
```

Nothing (integration tests, the CLI, a dev server) works against unbuilt packages.

### Integration tests

`yarn test:integration:http` / `yarn test:integration:modules` boot a full Medusa server per spec file against a fresh temporary Postgres database (created/dropped automatically via `pg-god`). Run individual specs with `yarn workspace ... ` or, from `integration-tests/http`, `yarn test:integration <path-to-spec>`.

Caveat: on the 4-core cloud VM, each suite's `beforeAll` (run all module migrations + boot the server) takes roughly 40-50s. Specs that hardcode a tight `jest.setTimeout(30000)` (for example `integration-tests/http/__tests__/region/admin/region.spec.ts`) can time out here — this is an environment speed issue, not a code bug. Prefer specs with larger timeouts (e.g. `store/admin/store.spec.ts` uses 90s) when smoke-testing, and mirror CI by passing `--maxWorkers=$(nproc)`.

### Running a live dev server

There is no root-level dev-server script; the monorepo is a set of packages, not a deployable app. To run a real server, create a minimal Medusa app that resolves the workspace packages (a `package.json` depending on `@medusajs/medusa`, a `tsconfig.json`, and a `medusa-config.ts` pointing `databaseUrl` at a Postgres DB), then:

```bash
export DATABASE_URL="postgres://postgres@localhost/<db>"
medusa db:migrate
medusa user -e admin@test.com -p supersecret   # create an admin user
medusa develop --no-lint                        # dev server on :9000, admin dashboard at /app
```

Gotcha: the built-in `medusa develop` linter fails in this monorepo with `eslint.findConfigFile is not a function` (ESLint 8 vs the CLI's expected API) and stalls startup. Always start with `--no-lint`. The admin dashboard is served at `http://localhost:9000/app`; authenticate against the Admin API via `POST /auth/user/emailpass`.
