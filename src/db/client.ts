import 'server-only';
import { PGlite } from '@electric-sql/pglite';
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
import { migrate as migratePglite } from 'drizzle-orm/pglite/migrator';
import { drizzle as drizzlePg } from 'drizzle-orm/node-postgres';
import { migrate as migratePg } from 'drizzle-orm/node-postgres/migrator';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { count } from 'drizzle-orm';
import { Pool } from 'pg';
import path from 'node:path';
import * as schema from './schema';
import { seed } from './seed';

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

const migrationsFolder = path.join(process.cwd(), 'drizzle');

async function init(): Promise<Db> {
  let db: Db;
  if (process.env.DATABASE_URL) {
    const pg = drizzlePg(new Pool({ connectionString: process.env.DATABASE_URL }), { schema });
    await migratePg(pg, { migrationsFolder });
    db = pg;
  } else {
    // Zero-setup local mode: an embedded Postgres (WASM). In-memory unless PGLITE_DIR is set.
    const lite = drizzlePglite(new PGlite(process.env.PGLITE_DIR ?? 'memory://'), { schema });
    await migratePglite(lite, { migrationsFolder });
    db = lite;
  }
  const [{ value }] = await db.select({ value: count() }).from(schema.products);
  if (value === 0) await seed(db);
  return db;
}

// One connection per server process, survives hot reloads in dev.
const globalForDb = globalThis as unknown as { verdantDb?: Promise<Db> };

export function getDb(): Promise<Db> {
  globalForDb.verdantDb ??= init();
  return globalForDb.verdantDb;
}
