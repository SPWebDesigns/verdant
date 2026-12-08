'use client';

import Link from 'next/link';
import { useOptimistic, useState, useTransition } from 'react';
import { updateCartItem } from '@/app/actions';
import type { CartLine as Line } from '@/lib/commerce';
import { formatPrice } from '@/lib/pricing';
import { ProductArt } from './product-art';

export function CartLine({ line }: { line: Line }) {
  const [pending, startTransition] = useTransition();
  const [quantity, setOptimisticQuantity] = useOptimistic(line.quantity);
  const [error, setError] = useState<string | null>(null);

  const change = (next: number) =>
    startTransition(async () => {
      setError(null);
      setOptimisticQuantity(next); // instant feedback; reverts automatically on failure
      const result = await updateCartItem(line.sku, next);
      if (!result.ok) setError(result.message);
    });

  return (
    <li className="flex gap-4 py-6" data-testid="cart-line" aria-busy={pending}>
      <ProductArt art={line.product.art} className="size-24 shrink-0 rounded-xl sm:size-28" />
      <div className="flex flex-1 flex-col">
        <div className="flex justify-between gap-4">
          <div>
            <Link href={`/products/${line.product.slug}`} className="font-medium hover:underline">{line.product.name}</Link>
            <p className="text-sm text-ink/55">{line.variantLabel}</p>
          </div>
          <p className="font-medium tabular-nums" data-testid="line-total">{formatPrice(line.unitPrice * quantity)}</p>
        </div>
        <div className="mt-auto flex items-center gap-4 pt-3">
          <div className="inline-flex items-center rounded-full border border-ink/15 bg-white">
            <button type="button" className="px-3 py-1.5 text-lg leading-none disabled:opacity-30" aria-label={`Decrease quantity of ${line.product.name}`} disabled={quantity <= 1} onClick={() => change(quantity - 1)}>−</button>
            <span className="w-8 text-center text-sm tabular-nums" aria-label="Quantity">{quantity}</span>
            <button type="button" className="px-3 py-1.5 text-lg leading-none disabled:opacity-30" aria-label={`Increase quantity of ${line.product.name}`} disabled={quantity >= Math.min(line.stock, 10)} onClick={() => change(quantity + 1)}>+</button>
          </div>
          <button type="button" className="text-sm text-ink/55 underline hover:text-ink" onClick={() => change(0)}>Remove</button>
        </div>
        {error && <p className="mt-2 text-sm text-red-600" role="alert">{error}</p>}
      </div>
    </li>
  );
}
