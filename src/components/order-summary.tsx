import { FREE_SHIPPING_THRESHOLD, formatPrice } from '@/lib/pricing';

export function OrderSummary({
  subtotal,
  shipping,
  total,
  remainingForFreeShipping,
  children,
}: {
  subtotal: number;
  shipping: number;
  total: number;
  remainingForFreeShipping?: number;
  children?: React.ReactNode;
}) {
  return (
    <section aria-labelledby="summary" className="rounded-3xl bg-white p-6">
      <h2 id="summary" className="font-display text-xl font-medium">Order summary</h2>
      {remainingForFreeShipping !== undefined && (
        <div className="mt-4">
          <p className="text-sm text-ink/70">
            {remainingForFreeShipping > 0
              ? `Add ${formatPrice(remainingForFreeShipping)} more for free standard shipping`
              : 'You’ve unlocked free standard shipping 🎉'}
          </p>
          <div className="mt-2 h-1.5 rounded-full bg-moss-50">
            <div
              className="h-1.5 rounded-full bg-moss-500 transition-all"
              style={{ width: `${Math.min(100, ((FREE_SHIPPING_THRESHOLD - remainingForFreeShipping) / FREE_SHIPPING_THRESHOLD) * 100)}%` }}
            />
          </div>
        </div>
      )}
      <dl className="mt-5 space-y-2 text-sm tabular-nums">
        <div className="flex justify-between"><dt className="text-ink/60">Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
        <div className="flex justify-between"><dt className="text-ink/60">Shipping</dt><dd>{shipping === 0 ? 'Free' : formatPrice(shipping)}</dd></div>
        <div className="flex justify-between border-t border-ink/10 pt-3 text-base font-semibold">
          <dt>Total</dt><dd data-testid="order-total">{formatPrice(total)}</dd>
        </div>
      </dl>
      {children}
    </section>
  );
}
