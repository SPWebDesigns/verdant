import { z } from 'zod';
import { CATEGORIES } from '@/db/catalog-data';

export const SORTS = {
  featured: 'Featured',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
  rating: 'Top rated',
} as const;
export type Sort = keyof typeof SORTS;

/**
 * Single source of truth for catalog filters. URL search params, the
 * filter sidebar and the AI search all produce this shape.
 */
export const filtersSchema = z.object({
  category: z.enum(CATEGORIES).optional(),
  light: z.enum(['low', 'medium', 'bright']).optional(),
  care: z.enum(['easy', 'moderate', 'expert']).optional(),
  petSafe: z.boolean().optional(),
  minPrice: z.number().nonnegative().optional(),
  maxPrice: z.number().positive().optional(),
  q: z.string().trim().min(1).max(80).optional(),
  sort: z.enum(Object.keys(SORTS) as [Sort, ...Sort[]]).default('featured'),
});
export type Filters = z.infer<typeof filtersSchema>;

type RawParams = Record<string, string | string[] | undefined>;

/** Parses untrusted URL params; invalid values are dropped instead of failing the page. */
export function parseFilters(params: RawParams): Filters {
  const one = (k: string) => {
    const v = params[k];
    return Array.isArray(v) ? v[0] : v;
  };
  const num = (k: string) => {
    const v = one(k);
    return v !== undefined && v !== '' && Number.isFinite(Number(v)) ? Number(v) : undefined;
  };
  const candidate = {
    category: one('category'),
    light: one('light'),
    care: one('care'),
    petSafe: one('petSafe') === 'true' ? true : undefined,
    minPrice: num('minPrice'),
    maxPrice: num('maxPrice'),
    q: one('q'),
    sort: one('sort'),
  };
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(candidate)) {
    if (value === undefined) continue;
    const field = filtersSchema.shape[key as keyof typeof filtersSchema.shape];
    const parsed = field.safeParse(value);
    if (parsed.success) out[key] = parsed.data;
  }
  return filtersSchema.parse(out);
}

export function filtersToSearchParams(filters: Partial<Filters>): URLSearchParams {
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === false || (key === 'sort' && value === 'featured')) continue;
    sp.set(key, String(value));
  }
  return sp;
}
