import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { listProducts } from '@/lib/catalog';
import { parseFilters } from '@/lib/filters';
import { FiltersPanel } from '@/components/filters-panel';
import { ProductGrid } from '@/components/product-card';
import { SortSelect } from '@/components/sort-select';
import { GridSkeleton } from '@/components/skeletons';

export const metadata: Metadata = { title: 'Shop' };

async function Results({ searchParams }: { searchParams: PageProps<'/shop'>['searchParams'] }) {
  const filters = parseFilters(await searchParams);
  const products = await listProducts(filters);
  return (
    <div className="grid gap-10 lg:grid-cols-[220px_1fr]">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <FiltersPanel filters={filters} />
      </aside>
      <div>
        <div className="mb-6 flex items-center justify-between gap-4">
          <p className="text-sm text-ink/60" data-testid="result-count">
            {products.length} {products.length === 1 ? 'product' : 'products'}
          </p>
          <SortSelect value={filters.sort} />
        </div>
        {products.length ? (
          <ProductGrid products={products} />
        ) : (
          <div className="rounded-2xl border border-dashed border-ink/15 p-12 text-center">
            <p className="font-medium">Nothing matches those filters.</p>
            <Link href="/shop" className="mt-3 inline-block text-sm text-moss-700 underline">Clear all filters</Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ShopPage({ searchParams }: PageProps<'/shop'>) {
  return (
    <div className="container-page py-10">
      <h1 className="mb-8 font-display text-4xl font-medium text-moss-900">Shop all</h1>
      <Suspense fallback={<GridSkeleton />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
