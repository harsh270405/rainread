import "server-only";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import { env } from "@/lib/env";
import * as schema from "./schema";

/** Until auth is added, everything belongs to this single local user. */
export const LOCAL_USER_ID = "local";

function createDb() {
  const { DATABASE_URL, DATABASE_AUTH_TOKEN } = env();
  if (DATABASE_URL.startsWith("file:")) {
    mkdirSync(path.dirname(DATABASE_URL.slice("file:".length)), {
      recursive: true,
    });
  }
  const client = createClient({
    url: DATABASE_URL,
    authToken: DATABASE_AUTH_TOKEN,
  });
  return drizzle(client, { schema });
}

export type Db = ReturnType<typeof createDb>;

const globalForDb = globalThis as unknown as {
  rainreadDb?: Promise<Db>;
};

async function init(): Promise<Db> {
  const db = createDb();
  await db.run("PRAGMA foreign_keys = ON");
  await migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
  await db
    .insert(schema.users)
    .values({ id: LOCAL_USER_ID, name: "Reader" })
    .onConflictDoNothing();
  return db;
}

/** Returns the migrated database (created and migrated once per process). */
export function getDb(): Promise<Db> {
  if (!globalForDb.rainreadDb) {
    globalForDb.rainreadDb = init().catch((err) => {
      globalForDb.rainreadDb = undefined;
      throw err;
    });
  }
  return globalForDb.rainreadDb;
}

export { schema };
