'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { addToCart } from '@/app/actions';
import { formatPrice } from '@/lib/pricing';

interface VariantOption {
  sku: string;
  label: string;
  price: number;
  stock: number;
}

export function AddToCart({ variants }: { variants: VariantOption[] }) {
  const firstAvailable = variants.find((v) => v.stock > 0) ?? variants[0];
  const [sku, setSku] = useState(firstAvailable.sku);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const selected = variants.find((v) => v.sku === sku)!;

  return (
    <div>
      <p className="font-display text-3xl font-medium tabular-nums" data-testid="price">
        {formatPrice(selected.price)}
      </p>

      {variants.length > 1 && (
        <fieldset className="mt-6">
          <legend className="mb-2 text-sm font-medium">Size</legend>
          <div className="flex flex-wrap gap-2">
            {variants.map((v) => (
              <label
                key={v.sku}
                className={`cursor-pointer rounded-xl border px-3.5 py-2 text-sm transition has-[:checked]:border-moss-900 has-[:checked]:bg-moss-50 has-[:disabled]:cursor-not-allowed has-[:disabled]:text-ink/35 has-[:disabled]:line-through ${'border-ink/15'}`}
              >
                <input
                  type="radio"
                  name="variant"
                  value={v.sku}
                  checked={sku === v.sku}
                  disabled={v.stock === 0}
                  onChange={() => {
                    setSku(v.sku);
                    setFeedback(null);
                  }}
                  className="sr-only"
                />
                {v.label}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <p className={`mt-4 text-sm ${selected.stock <= 5 ? 'text-clay-500' : 'text-moss-700'}`}>
        {selected.stock === 0 ? 'Sold out' : selected.stock <= 5 ? `Only ${selected.stock} left` : 'In stock, ships in 1–2 days'}
      </p>

      <button
        type="button"
        className="btn-primary mt-5 w-full py-3.5 text-base sm:w-auto sm:px-10"
        disabled={pending || selected.stock === 0}
        onClick={() =>
          startTransition(async () => {
            const result = await addToCart(sku);
            setFeedback(result.ok ? { ok: true, message: result.message ?? 'Added to cart' } : result);
          })
        }
      >
        {pending ? 'Adding…' : 'Add to cart'}
      </button>

      <p role="status" aria-live="polite" className="mt-3 min-h-5 text-sm">
        {feedback &&
          (feedback.ok ? (
            <span className="text-moss-700">
              ✓ {feedback.message} · <Link href="/cart" className="font-medium underline">View cart</Link>
            </span>
          ) : (
            <span className="text-red-600">{feedback.message}</span>
          ))}
      </p>
    </div>
  );
}
