import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { getCart } from '@/lib/cart';
import { totals } from '@/lib/pricing';
import { CartLine } from '@/components/cart-line';
import { OrderSummary } from '@/components/order-summary';

export const metadata: Metadata = { title: 'Cart' };

async function CartContents() {
  const { lines } = await getCart();
  if (lines.length === 0) {
    return (
      <div className="rounded-3xl bg-white p-12 text-center">
        <p className="font-display text-2xl">Your cart is empty</p>
        <p className="mt-2 text-ink/60">Find something green to take home.</p>
        <Link href="/shop" className="btn-primary mt-6">Browse the shop</Link>
      </div>
    );
  }
  const t = totals(lines);
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
      <ul className="divide-y divide-ink/10 border-y border-ink/10">
        {lines.map((line) => (
          <CartLine key={line.sku} line={line} />
        ))}
      </ul>
      <div className="lg:sticky lg:top-24 lg:self-start">
        <OrderSummary {...t}>
          <Link href="/checkout" className="btn-primary mt-6 w-full py-3">Checkout</Link>
          <p className="mt-3 text-center text-xs text-ink/50">Shipping calculated for standard delivery</p>
        </OrderSummary>
      </div>
    </div>
  );
}

export default function CartPage() {
  return (
    <div className="container-page py-10">
      <h1 className="mb-8 font-display text-4xl font-medium text-moss-900">Your cart</h1>
      <Suspense fallback={<div className="h-64 animate-pulse rounded-3xl bg-ink/5" />}>
        <CartContents />
      </Suspense>
    </div>
  );
}
