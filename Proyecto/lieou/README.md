# Lieou

Lieou is a place-discovery application that helps people find local places and helps businesses share their locations. It is built with Next.js, React, Effect RPC, Drizzle ORM, PostgreSQL, and PostGIS.

## Requirements

- Node.js
- pnpm
- Docker and Docker Compose
- Clerk credentials (required for production builds)
- A LocationIQ API key for geocoding
- Cloudflare R2 credentials for image storage

## Local setup

1. Install dependencies:

   ```bash
   pnpm install --frozen-lockfile
   ```

2. Start PostgreSQL with PostGIS:

   ```bash
   docker compose up -d db
   ```

3. Copy `.env.example` to `.env` and fill in the credentials required by the features you want to run.
4. Apply database migrations:

   ```bash
   pnpm db migrate
   ```

5. Start the development server:

   ```bash
   pnpm dev
   ```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

See `.env.example` for the complete list. The app uses `DATABASE_URL` for PostgreSQL, Clerk keys for authentication, `LOCATIONIQ_API_KEY` for geocoding, and the `R2_*` variables for image storage.

## Useful commands

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Create a production build |
| `pnpm start` | Run the production server |
| `pnpm test` | Run the Vitest suite |
| `pnpm lint` | Run ESLint |
| `pnpm type-check` | Run the TypeScript type check |
| `pnpm db generate` | Generate database migrations |
| `pnpm db migrate` | Apply database migrations |

The user repository tests use PGlite. Place repository tests require PostGIS and run when `POSTGIS_TEST_DATABASE_URL` points to a test database with PostGIS available; they are skipped otherwise. The GitHub Actions workflow starts a disposable PostGIS service for these tests.

## Documentation

- [Architecture and project patterns](docs/architecture-and-patterns.md)
- [Data-fetching pattern](docs/data-fetching-pattern.md)
- [Effect Schema patterns](docs/effect-schema-patterns.md)
- [PostGIS and PostgreSQL extensions](docs/postgis.md)
