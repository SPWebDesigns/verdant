import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { getCart } from '@/lib/cart';
import { CheckoutForm } from '@/components/checkout-form';

export const metadata: Metadata = { title: 'Checkout' };

async function Checkout() {
  const { lines } = await getCart();
  if (lines.length === 0) redirect('/cart');
  return <CheckoutForm lines={lines.map(({ unitPrice, quantity }) => ({ unitPrice, quantity }))} />;
}

export default function CheckoutPage() {
  return (
    <div className="container-page py-10">
      <h1 className="mb-8 font-display text-4xl font-medium text-moss-900">Checkout</h1>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-ink/5" />}>
        <Checkout />
      </Suspense>
    </div>
  );
}
