import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { and, asc, desc, eq, gte, ilike, inArray, lte, ne, or, sql, type SQL } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { products, variants, type Product, type Variant } from '@/db/schema';
import type { Filters } from './filters';

export type ProductWithVariants = Product & { variants: Variant[]; inStock: boolean };

async function withVariants(rows: Product[]): Promise<ProductWithVariants[]> {
  if (rows.length === 0) return [];
  const db = await getDb();
  const all = await db
    .select()
    .from(variants)
    .where(inArray(variants.productSlug, rows.map((r) => r.slug)))
    .orderBy(asc(variants.priceDelta));
  return rows.map((p) => {
    const vs = all.filter((v) => v.productSlug === p.slug);
    return { ...p, variants: vs, inStock: vs.some((v) => v.stock > 0) };
  });
}

/**
 * Catalog reads are cached and tagged; checkout calls `updateTag('products')`
 * after stock changes so pages never show stale availability for long.
 */
export async function listProducts(filters: Filters): Promise<ProductWithVariants[]> {
  'use cache';
  cacheTag('products');
  cacheLife('hours');

  const db = await getDb();
  const where: SQL[] = [];
  if (filters.category) where.push(eq(products.category, filters.category));
  if (filters.light) where.push(eq(products.light, filters.light));
  if (filters.care) where.push(eq(products.care, filters.care));
  if (filters.petSafe) where.push(eq(products.petSafe, true));
  if (filters.minPrice !== undefined) where.push(gte(products.price, filters.minPrice));
  if (filters.maxPrice !== undefined) where.push(lte(products.price, filters.maxPrice));
  if (filters.q) {
    // Each word must match somewhere: name, latin name, description or tags.
    for (const word of filters.q.split(/\s+/).slice(0, 5)) {
      const term = `%${word}%`;
      where.push(
        or(
          ilike(products.name, term),
          ilike(products.latinName, term),
          ilike(products.description, term),
          sql`array_to_string(${products.tags}, ' ') ilike ${term}`,
        )!,
      );
    }
  }

  const order = {
    featured: [desc(products.featured), desc(products.reviewCount)],
    'price-asc': [asc(products.price)],
    'price-desc': [desc(products.price)],
    rating: [desc(products.rating), desc(products.reviewCount)],
  }[filters.sort];

  const rows = await db
    .select()
    .from(products)
    .where(where.length ? and(...where) : undefined)
    .orderBy(...order);
  return withVariants(rows);
}

export async function getProduct(slug: string): Promise<ProductWithVariants | null> {
  'use cache';
  cacheTag('products', `product:${slug}`);
  cacheLife('hours');

  const db = await getDb();
  const [row] = await db.select().from(products).where(eq(products.slug, slug));
  if (!row) return null;
  const [product] = await withVariants([row]);
  return product;
}

export async function getRelated(product: Product, limit = 4) {
  'use cache';
  cacheTag('products');
  cacheLife('hours');

  const db = await getDb();
  const rows = await db
    .select()
    .from(products)
    .where(and(eq(products.category, product.category), ne(products.slug, product.slug)))
    .orderBy(desc(products.rating))
    .limit(limit);
  return withVariants(rows);
}

export async function getAllSlugs() {
  const db = await getDb();
  return db.select({ slug: products.slug }).from(products);
}
