import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { io } from 'next/cache';
import { getDb } from '@/db/client';
import { getOrder } from '@/lib/commerce';
import { SHIPPING_METHODS, formatPrice, type ShippingMethod } from '@/lib/pricing';

export const metadata: Metadata = { title: 'Order confirmed' };

async function Confirmation({ params }: { params: PageProps<'/order/[number]'>['params'] }) {
  const { number } = await params;
  await io();
  const order = await getOrder(await getDb(), number);
  if (!order) notFound();
  const method = SHIPPING_METHODS[order.shippingMethod as ShippingMethod];

  return (
    <div className="mx-auto max-w-2xl">
      <div className="text-center">
        <p className="mx-auto grid size-14 place-items-center rounded-full bg-moss-100 text-2xl text-moss-900">✓</p>
        <h1 className="mt-4 font-display text-4xl font-medium text-moss-900">Thank you, {order.shipping.name.split(' ')[0]}!</h1>
        <p className="mt-2 text-ink/65">
          Order <strong data-testid="order-number">{order.number}</strong> is confirmed. A receipt is on its way to {order.email}.
        </p>
      </div>

      <section className="mt-10 rounded-3xl bg-white p-6">
        <ul className="divide-y divide-ink/10">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-4 py-3 text-sm">
              <span>
                {item.quantity} × {item.name} <span className="text-ink/50">· {item.variantLabel}</span>
              </span>
              <span className="tabular-nums">{formatPrice(item.unitPrice * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1.5 border-t border-ink/10 pt-4 text-sm tabular-nums">
          <div className="flex justify-between"><dt className="text-ink/60">Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-ink/60">{method.label} shipping</dt><dd>{order.shippingCost === 0 ? 'Free' : formatPrice(order.shippingCost)}</dd></div>
          <div className="flex justify-between text-base font-semibold"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
        </dl>
      </section>

      <section className="mt-4 grid gap-4 rounded-3xl bg-white p-6 text-sm sm:grid-cols-2">
        <div>
          <p className="font-medium">Shipping to</p>
          <p className="mt-1 text-ink/65">
            {order.shipping.name}<br />{order.shipping.address}<br />{order.shipping.postalCode} {order.shipping.city}<br />{order.shipping.country}
          </p>
        </div>
        <div>
          <p className="font-medium">Delivery</p>
          <p className="mt-1 text-ink/65">{method.label} · {method.eta}</p>
        </div>
      </section>

      <div className="mt-8 text-center">
        <Link href="/shop" className="btn-outline">Continue shopping</Link>
      </div>
    </div>
  );
}

export default function OrderPage({ params }: PageProps<'/order/[number]'>) {
  return (
    <div className="container-page py-12">
      <Suspense fallback={<div className="mx-auto h-96 max-w-2xl animate-pulse rounded-3xl bg-ink/5" />}>
        <Confirmation params={params} />
      </Suspense>
    </div>
  );
}
