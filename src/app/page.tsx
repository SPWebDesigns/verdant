import Link from 'next/link';
import { listProducts } from '@/lib/catalog';
import { CATEGORIES, CATALOG } from '@/db/catalog-data';
import { ProductGrid } from '@/components/product-card';
import { ProductArt } from '@/components/product-art';
import { SearchBox } from '@/components/search-box';

const PROMPTS = [
  'Easy plant for a beginner',
  'Pet safe plant for a dark bathroom',
  'Something for a sunny windowsill under $25',
  'A gift for a plant lover',
];

const categoryArt = Object.fromEntries(
  CATEGORIES.map((c) => [c, CATALOG.find((p) => p.category === c)!.art]),
);

export default async function HomePage() {
  const featured = (await listProducts({ sort: 'featured' })).filter((p) => p.featured).slice(0, 4);
  const hero = CATALOG[0].art;

  return (
    <>
      <section className="container-page grid items-center gap-10 pt-10 pb-16 lg:grid-cols-[1.1fr_1fr] lg:pt-16">
        <div>
          <p className="text-sm font-medium tracking-wide text-moss-700 uppercase">Plants for real homes</p>
          <h1 className="mt-3 font-display text-5xl leading-[1.05] font-medium tracking-tight text-moss-900 sm:text-6xl">
            Find the plant that fits your light, your pets and your routine.
          </h1>
          <p className="mt-5 max-w-lg text-lg text-ink/65">
            Describe your space in your own words and our AI-assisted search narrows the shop down for you.
          </p>
          <div className="mt-8 max-w-xl">
            <SearchBox />
          </div>
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Example searches">
            {PROMPTS.map((p) => (
              <li key={p}>
                <Link href={`/search?q=${encodeURIComponent(p)}`} className="inline-block rounded-full border border-ink/10 bg-white px-3 py-1.5 text-sm text-ink/70 hover:border-moss-700 hover:text-moss-900">
                  {p}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <ProductArt art={hero} title="Monstera in a stone pot" className="aspect-square w-full rounded-[2.5rem]" />
          <div className="absolute -bottom-5 left-6 rounded-2xl bg-white px-4 py-3 shadow-lg shadow-ink/5">
            <p className="text-xs text-ink/50">Customer favourite</p>
            <p className="font-medium">Monstera Deliciosa · ★ 4.8</p>
          </div>
        </div>
      </section>

      <section className="container-page" aria-labelledby="categories">
        <h2 id="categories" className="font-display text-3xl font-medium text-moss-900">Shop by category</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {CATEGORIES.map((c) => (
            <Link key={c} href={`/shop?category=${encodeURIComponent(c)}`} className="group overflow-hidden rounded-2xl bg-white">
              <ProductArt art={categoryArt[c]} className="aspect-[4/3] w-full transition group-hover:scale-[1.03]" />
              <p className="px-4 py-3 font-medium">{c} →</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-page mt-20" aria-labelledby="featured">
        <div className="flex items-end justify-between">
          <h2 id="featured" className="font-display text-3xl font-medium text-moss-900">Bestsellers</h2>
          <Link href="/shop" className="text-sm font-medium text-moss-700 hover:underline">View all</Link>
        </div>
        <div className="mt-6">
          <ProductGrid products={featured} />
        </div>
      </section>

      <section className="container-page mt-20 grid gap-6 rounded-3xl bg-moss-50 p-8 sm:grid-cols-3 sm:p-12">
        {[
          ['Healthy on arrival', 'Every plant is checked by hand and packed to travel.'],
          ['Free shipping over $75', 'Standard delivery in 3–5 business days.'],
          ['30-day guarantee', 'If it does not thrive, we replace it.'],
        ].map(([title, body]) => (
          <div key={title}>
            <p className="font-display text-xl font-medium text-moss-900">{title}</p>
            <p className="mt-1 text-sm text-ink/60">{body}</p>
          </div>
        ))}
      </section>
    </>
  );
}
