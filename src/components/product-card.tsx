import Link from 'next/link';
import type { ProductWithVariants } from '@/lib/catalog';
import { formatPrice } from '@/lib/pricing';
import { ProductArt } from './product-art';
import { Rating } from './rating';

const LIGHT = { low: 'Low light', medium: 'Medium light', bright: 'Bright light' } as const;

export function ProductCard({ product }: { product: ProductWithVariants }) {
  const onSale = product.compareAtPrice && product.compareAtPrice > product.price;
  return (
    <article className="group relative" data-testid="product-card">
      <div className="relative overflow-hidden rounded-2xl">
        <ProductArt art={product.art} title={product.name} className="aspect-square w-full transition duration-500 group-hover:scale-[1.03]" />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {onSale && <span className="rounded-full bg-clay-500 px-2.5 py-1 text-xs font-medium text-white">Sale</span>}
          {product.petSafe && <span className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-moss-900">Pet safe</span>}
          {!product.inStock && <span className="rounded-full bg-ink px-2.5 py-1 text-xs font-medium text-white">Sold out</span>}
        </div>
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="font-medium">
            <Link href={`/products/${product.slug}`} className="after:absolute after:inset-0">
              {product.name}
            </Link>
          </h3>
          <p className="mt-0.5 text-sm text-ink/55">
            {product.light ? LIGHT[product.light] : product.category}
          </p>
        </div>
        <div className="text-right">
          <p className="font-medium tabular-nums">{formatPrice(product.price)}</p>
          {onSale && <p className="text-sm text-ink/45 line-through tabular-nums">{formatPrice(product.compareAtPrice!)}</p>}
        </div>
      </div>
      <Rating value={product.rating} count={product.reviewCount} className="mt-1.5" />
    </article>
  );
}

export function ProductGrid({ products }: { products: ProductWithVariants[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.slug} product={p} />
      ))}
    </div>
  );
}
