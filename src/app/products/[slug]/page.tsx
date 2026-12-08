import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAllSlugs, getProduct, getRelated } from '@/lib/catalog';
import { ProductArt } from '@/components/product-art';
import { ProductGrid } from '@/components/product-card';
import { Rating } from '@/components/rating';
import { AddToCart } from '@/components/add-to-cart';

export async function generateStaticParams() {
  return getAllSlugs();
}

export async function generateMetadata({ params }: PageProps<'/products/[slug]'>): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  return product ? { title: product.name, description: product.description } : {};
}

const FACTS = {
  light: { low: 'Tolerates low light', medium: 'Bright, indirect light', bright: 'Loves direct sun' },
  care: { easy: 'Easy — great for beginners', moderate: 'Moderate — likes a routine', expert: 'Expert — a bit of a diva' },
} as const;

export default async function ProductPage({ params }: PageProps<'/products/[slug]'>) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const related = await getRelated(product);

  const facts = [
    product.light && ['☀', 'Light', FACTS.light[product.light]],
    product.care && ['✿', 'Care', FACTS.care[product.care]],
    product.light && ['🐾', 'Pets', product.petSafe ? 'Non-toxic to cats & dogs' : 'Keep away from pets'],
  ].filter(Boolean) as [string, string, string][];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    aggregateRating: { '@type': 'AggregateRating', ratingValue: product.rating, reviewCount: product.reviewCount },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'USD',
      price: product.price,
      availability: product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <div className="container-page py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-ink/55">
        <Link href="/shop" className="hover:text-ink">Shop</Link>
        <span className="mx-2">/</span>
        <Link href={`/shop?category=${encodeURIComponent(product.category)}`} className="hover:text-ink">{product.category}</Link>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <ProductArt art={product.art} title={product.name} className="aspect-square w-full rounded-3xl" />

        <div className="lg:py-4">
          <h1 className="font-display text-4xl font-medium tracking-tight text-moss-900 sm:text-5xl">{product.name}</h1>
          {product.latinName && <p className="mt-1 text-ink/50 italic">{product.latinName}</p>}
          <Rating value={product.rating} count={product.reviewCount} className="mt-3 text-sm" />

          <div className="mt-6">
            <AddToCart
              variants={product.variants.map((v) => ({
                sku: v.sku,
                label: v.label,
                stock: v.stock,
                price: product.price + v.priceDelta,
              }))}
            />
          </div>

          <p className="mt-8 leading-relaxed text-ink/75">{product.description}</p>

          {facts.length > 0 && (
            <dl className="mt-8 grid gap-3 sm:grid-cols-3">
              {facts.map(([icon, label, value]) => (
                <div key={label} className="rounded-2xl bg-white p-4">
                  <dt className="text-xs font-semibold tracking-wide text-ink/45 uppercase">
                    <span aria-hidden>{icon} </span>{label}
                  </dt>
                  <dd className="mt-1 text-sm">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20" aria-labelledby="related">
          <h2 id="related" className="mb-6 font-display text-3xl font-medium text-moss-900">You might also like</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
