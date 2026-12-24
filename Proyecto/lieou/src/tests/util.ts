import { DB, makeQueryHelper } from "@/server/db/service"
import { drizzle as drizzle_pglite } from "drizzle-orm/pglite"
import { drizzle as drizzle_pg } from "drizzle-orm/node-postgres"
import { migrate as migrate_pg } from "drizzle-orm/node-postgres/migrator"
import { sql } from "drizzle-orm"
import { Layer, Effect } from "effect"
import { Pool } from "pg"
import * as dbSchema from "@/server/db/schema"

export const DBTest = Layer.effect(
  DB,
  Effect.gen(function* () {
    yield* Effect.logInfo("Creating client")
    const client = yield* Effect.sync(() => {
      return drizzle_pglite({
        schema: dbSchema,
      })
    })
    yield* Effect.logInfo("Client created")
    yield* Effect.promise(() =>
      client.execute(sql`
        CREATE TABLE "user" (
          "id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
          "clerk_id" text NOT NULL UNIQUE,
          "email" text NOT NULL UNIQUE,
          "full_name" text NOT NULL,
          "role" text NOT NULL,
          "created_at" timestamp DEFAULT now()
        )
      `),
    )

    return new DB({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      client: client as any,
      DBQuery: makeQueryHelper(client),
    })
  }),
)

const postgisPool = process.env.POSTGIS_TEST_DATABASE_URL
  ? new Pool({ connectionString: process.env.POSTGIS_TEST_DATABASE_URL })
  : undefined
const postgisClient = postgisPool
  ? drizzle_pg(postgisPool, { schema: dbSchema })
  : undefined
let migrations: Promise<void> | undefined

export const DBPostgisTest = Layer.effect(
  DB,
  Effect.gen(function* () {
    if (!postgisPool || !postgisClient) {
      return yield* Effect.die(
        new Error("POSTGIS_TEST_DATABASE_URL is required for PostGIS tests"),
      )
    }

    const runMigrations = (migrations ??= (async () => {
      await postgisPool.query("CREATE EXTENSION IF NOT EXISTS postgis")
      await migrate_pg(postgisClient, {
        migrationsFolder: "./src/server/db/migrations",
      })
    })())
    yield* Effect.promise(() => runMigrations)

    return new DB({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      client: postgisClient as any,
      DBQuery: makeQueryHelper(postgisClient),
    })
  }),
)

export const closePostgisTestPool = async () => {
  await postgisPool?.end()
}

