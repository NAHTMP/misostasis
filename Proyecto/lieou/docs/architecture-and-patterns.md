# Architecture and project patterns

This guide describes the application's architecture and conventions for building features with Effect, typed RPC, and clear service and repository layers.

## Technology stack

- **Effect** for functional composition, dependency injection, and typed effects.
- **`@effect/rpc`** for schema-validated RPC contracts and NDJSON transport.
- **Drizzle ORM** for PostgreSQL schema definition and queries.
- **React Query and `effect-query`** for running Effect programs from React with caching and request state.
- **Clerk** for authentication in Next.js.
- **Next.js App Router** for the UI and the `/rpc` endpoint.

## Project structure

- `src/server/db/`: Drizzle schema, database service, and SQL migrations.
- `src/server/repositories/`: data-access services that query the database.
- `src/server/services/`: domain logic that uses repositories and authentication.
- `src/server/schemas/`: shared Effect schemas and application types.
- `src/server/utils/`: shared server utilities, including authentication helpers.
- `src/server/rpc/groups/`: RPC contracts organized by domain.
- `src/server/rpc/handlers/`: implementations of RPC contracts.
- `src/server/rpc/middlewares/`: RPC middleware and its live implementation.
- `src/app/rpc/route.ts`: Next.js route that exposes the RPC server.
- `src/lib/effect-query.ts`: typed RPC client and Effect Query setup.
- `src/data-access/`: React Query options for application queries and mutations.
- `src/app/`: pages, layouts, and UI components.

## Request and dependency flow

The application follows this flow:

```text
UI -> React Query/effect-query -> RPC client -> /rpc
   -> RPC handler -> domain service -> repository -> DB service -> PostgreSQL
```

The server RPC layer combines domain handlers, authentication middleware, NDJSON serialization, and the HTTP context. Handlers call domain services; services contain business rules and use repositories; repositories are the only layer that should issue database queries.

## Dependency injection

Define reusable services with `Effect.Service` and provide their dependencies through `Layer`. For example, repositories depend on the `DB` service, and domain services depend on repositories. This keeps database and external-service implementations replaceable in tests without manually constructing dependencies in application code.

Use the live database layer in production and provide a test layer when running tests. The shared database service is the single entry point for repository queries.

## RPC conventions

Keep RPC contracts in `src/server/rpc/groups/`, with one file per domain. Define payload and error types with Effect `Schema`, apply authentication middleware where required, and implement the contract in the corresponding handler under `src/server/rpc/handlers/`.

To add an RPC domain:

1. Define its RPCs in `src/server/rpc/groups/<domain>.rpcs.ts`.
2. Add the handler in `src/server/rpc/handlers/<domain>.handler.ts`.
3. Merge and export the group in `src/server/rpc/groups/index.ts`.
4. Merge and export the handler in `src/server/rpc/handlers/index.ts`.
5. Add client query or mutation options under `src/data-access/` when the UI needs them.

The Next.js route should remain a thin wrapper around the handler configured in `src/server/rpc/server.ts`.

## Database and tests

Keep database schema changes in `src/server/db/schema.ts` and generate migrations with Drizzle. Repositories must use the injected `DB` service rather than creating database clients themselves.

The user repository tests use PGlite, which does not support the PostGIS geometry type in the production schema, so that fixture creates the `user` table directly. Place repository tests use `POSTGIS_TEST_DATABASE_URL` when configured and are skipped otherwise. The CI workflow starts a disposable PostGIS database for those tests.

## Conventions

- Keep RPC contracts as the typed boundary between client and server.
- Put business rules in services and persistence logic in repositories.
- Use middleware to provide request context, such as the authenticated session.
- Put shared utilities, such as authentication helpers, in `src/server/utils/`.
- For simple queries, call React Query directly from the page/container. Add custom hooks only when they contain meaningful shared or stateful logic.
- Keep UI components focused on rendering and keep loading and error handling in their page/container.
