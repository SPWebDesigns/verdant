import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import * as schema from './schema';
import { CATALOG } from './catalog-data';

export async function seed(db: PgDatabase<PgQueryResultHKT, typeof schema>) {
  await db.transaction(async (tx) => {
    await tx.insert(schema.products).values(
      CATALOG.map((entry) => {
        const { variants, ...product } = entry;
        void variants;
        return product;
      }),
    );
    await tx
      .insert(schema.variants)
      .values(CATALOG.flatMap((p) => p.variants.map((v) => ({ ...v, productSlug: p.slug }))));
  });
}
