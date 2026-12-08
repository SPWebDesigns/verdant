import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { listProducts } from '@/lib/catalog';
import { interpretQuery } from '@/lib/ai/search';
import { filtersToSearchParams, type Filters } from '@/lib/filters';
import { ProductGrid } from '@/components/product-card';
import { SearchBox } from '@/components/search-box';
import { GridSkeleton } from '@/components/skeletons';

export const metadata: Metadata = { title: 'Search' };

const CHIP_LABELS: Partial<Record<keyof Filters, (v: never) => string>> = {
  category: (v: string) => v,
  light: (v: string) => `${v[0].toUpperCase()}${v.slice(1)} light`,
  care: (v: string) => `${v[0].toUpperCase()}${v.slice(1)} care`,
  petSafe: () => 'Pet safe',
  minPrice: (v: number) => `From $${v}`,
  maxPrice: (v: number) => `Up to $${v}`,
  q: (v: string) => `“${v}”`,
};

async function Results({ query }: { query: string }) {
  const { filters, summary, source } = await interpretQuery(query);
  let products = await listProducts(filters);
  let relaxed = false;
  // If the keyword made results empty, retry without it before giving up.
  if (products.length === 0 && filters.q) {
    products = await listProducts({ ...filters, q: undefined });
    relaxed = products.length > 0;
  }

  const chips = (Object.keys(CHIP_LABELS) as (keyof Filters)[])
    .filter((k) => filters[k] !== undefined && !(relaxed && k === 'q'))
    .map((k) => ({ key: k, label: CHIP_LABELS[k]!(filters[k] as never) }));

  return (
    <>
      <div className="mb-8 rounded-2xl border border-moss-100 bg-white p-5" data-testid="interpretation">
        <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-moss-700 uppercase">
          ✦ {source === 'ai' ? 'AI understood' : 'We understood'}
        </p>
        <p className="mt-1.5 text-ink/80">{summary}</p>
        {chips.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2" aria-label="Applied filters">
            {chips.map((c) => (
              <li key={c.key} className="rounded-full bg-moss-50 px-3 py-1 text-sm text-moss-900">{c.label}</li>
            ))}
          </ul>
        )}
        <Link href={`/shop?${filtersToSearchParams(relaxed ? { ...filters, q: undefined } : filters)}`} className="mt-3 inline-block text-sm text-moss-700 underline">
          Refine these filters
        </Link>
      </div>
      {relaxed && <p className="mb-4 text-sm text-ink/60">No exact matches for “{filters.q}”, so here are close alternatives.</p>}
      {products.length ? (
        <ProductGrid products={products} />
      ) : (
        <p className="rounded-2xl border border-dashed border-ink/15 p-12 text-center text-ink/70">
          No products match. Try describing it differently, or <Link href="/shop" className="underline">browse the shop</Link>.
        </p>
      )}
    </>
  );
}

export default async function SearchPage({ searchParams }: PageProps<'/search'>) {
  return (
    <div className="container-page py-10">
      <h1 className="mb-6 font-display text-4xl font-medium text-moss-900">Search</h1>
      <Suspense fallback={<GridSkeleton />}>
        <SearchBody searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function SearchBody({ searchParams }: { searchParams: PageProps<'/search'>['searchParams'] }) {
  const raw = (await searchParams).q;
  const query = (Array.isArray(raw) ? raw[0] : raw)?.trim().slice(0, 200) ?? '';
  return (
    <>
      <div className="mb-8 max-w-2xl">
        <SearchBox defaultValue={query} />
      </div>
      {query ? (
        <Suspense key={query} fallback={<GridSkeleton />}>
          <Results query={query} />
        </Suspense>
      ) : (
        <p className="text-ink/60">Describe what you’re looking for — light, pets, budget, style.</p>
      )}
    </>
  );
}
