# Nuxt Nest Starter

pnpm + Turborepo starter extracted from the [sarpbc](https://github.com/sarpbc/sarpbc) stack: Nuxt 4, NestJS (Fastify), MikroORM, PostgreSQL, Redis, [Better Auth](https://better-auth.com) sessions, and an OAuth-protected MCP endpoint.

Use it as a GitHub template, then rename the `@starter/*` package scope to your own.

```mermaid
flowchart LR
  Browser --> Front["apps/front :4000"]
  Front -->|"session cookie"| Back["apps/back :4001"]
  Agent["MCP client"] -->|"OAuth bearer"| Back
  Back --> Postgres[(PostgreSQL)]
  Back --> Redis[(Redis)]
```

## What you get

- `apps/front` — Nuxt 4 SSR site (Nuxt UI, i18n `en` / `fr`, cookie session)
- `apps/back` — NestJS API (Fastify, MikroORM, Better Auth, MCP server, user roles, Google sign-in optional)
- `packages/types` and `packages/utils` — framework-free shared code
- `packages/composables` — Nuxt API client and `useUser()`
- `packages/ui` — empty Nuxt module for shared Vue components you add later
- Dockerfiles, local Compose, PR CI, oxlint / oxfmt

Redis is included so `/health` and future cache/session work have a broker. Nothing else uses it yet.

## Prerequisites

- Node.js 24.23.0 (see `.nvmrc`)
- pnpm 12+
- Docker and Docker Compose for local Postgres and Redis

## Install

```bash
pnpm install
cp apps/front/.env.example apps/front/.env
cp apps/back/.env.example apps/back/.env
```

## Run locally

```bash
docker compose -f docker-compose.local.yml up -d
pnpm --filter back run mikro:migrate
pnpm dev
```

- Front: http://localhost:4000
- API: http://localhost:4001/health

Register on the front, then promote yourself to admin:

```sql
UPDATE "user" SET role = 'admin' WHERE email = 'you@example.com';
```

Every user has a string `role`: `user` (default on sign-up, which cannot set it) or `admin`. Add roles in `apps/back/src/user/domain/user-role.ts` and `packages/types/src/user.ts`.

## Scripts

| Script                        | What it does      |
| ----------------------------- | ----------------- |
| `pnpm dev`                    | Run all apps      |
| `pnpm dev:front` / `dev:back` | One app           |
| `pnpm build`                  | Build all         |
| `pnpm lint` / `pnpm fmt`      | oxlint / oxfmt    |
| `pnpm test:back`              | Vitest unit tests |

## Auth

[Better Auth](https://better-auth.com) serves sign-up, sign-in, sign-out and Google sign-in under `/auth/*` on the API and stores users in the `user` table. Browser sessions use the httpOnly `starter.session_token` cookie (30 days, refreshed daily). Front calls Nest directly (`NUXT_PUBLIC_API_BASE`) with `credentials: "include"`. There is no Nitro API proxy.

Nest routes use `AuthGuard` (`apps/back/src/auth/auth.guard.ts`), which reads the Better Auth session and rejects writes from origins outside CORS.

Passwords must be 8–100 characters.

Optional Google sign-in: set `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` on the API, allow `<API_URL>/auth/callback/google` as a redirect URI in Google Cloud, and set `NUXT_PUBLIC_GOOGLE_AUTH=true` on the front.

## MCP

`POST /mcp` is a stateless [Model Context Protocol](https://modelcontextprotocol.io) server (Streamable HTTP). Add `<API_URL>/mcp` to Claude, ChatGPT, Cursor or any MCP client: it discovers OAuth from `/.well-known/oauth-protected-resource/mcp`, registers itself, sends the user to `/login` and `/oauth/consent` on the front, and calls the server with a JWT access token for the `starter:mcp` scope. Revoking the consent cuts the client off.

Tools act as the signed-in user. Register new ones in `apps/back/src/mcp/mcp-server.factory.ts`; `get_profile` shows the pattern.

## Production

Copying `.env.example` is not enough. In production the API refuses to start unless:

- `BETTER_AUTH_SECRET` is at least 32 random characters
- `API_URL` is set to the public API origin (Better Auth base URL, OAuth issuer, MCP resource)
- `FRONT_URL` is set to the public site origin (CORS, login and consent pages)

CORS allows localhost only in development. In production it allows `FRONT_URL` plus optional `CORS_ORIGINS` (comma-separated). Set `COOKIE_DOMAIN` if the API and site share a parent domain.

Build images from the repository root:

```bash
docker build -f apps/back/Dockerfile --build-arg APP_RELEASE=local .
docker build -f apps/front/Dockerfile --build-arg APP_RELEASE=local --build-arg NUXT_PUBLIC_API_BASE=https://api.example.com .
```

Put production secrets in Docker secrets or your host secret store (`/run/secrets/starter_better_auth_secret`, `starter_db_password`, …). See `apps/back/.env.example`.

## Adding a feature

1. New Nest module under `apps/back/src/<feature>/` (entity, repository, service, controller, DTOs).
2. Register the entity in `mikro-orm.entities.ts` and create a migration (`pnpm --filter back mikro:migrate:create`).
3. Shared types go in `packages/types`. Shared Vue components go in `packages/ui`.
4. Nuxt pages consume the API with `apiFetch`. Role-restricted routes: `@UseGuards(AuthGuard, RolesGuard)` + `@Roles("admin")` on the API.

## License

MIT. See `CONTRIBUTING.md` and `CODE_OF_CONDUCT.md`.
