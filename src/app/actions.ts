'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { refresh, updateTag } from 'next/cache';
import { z } from 'zod';
import { getDb } from '@/db/client';
import { CART_COOKIE } from '@/lib/cart';
import {
  addItem,
  checkoutSchema,
  CommerceError,
  createCart,
  MAX_QTY_PER_LINE,
  placeOrder as placeOrderCore,
  setQuantity,
} from '@/lib/commerce';

export type ActionResult = { ok: true; message?: string } | { ok: false; message: string };

const skuSchema = z.string().regex(/^[A-Z0-9-]{3,20}$/);
const qtySchema = z.number().int().min(0).max(MAX_QTY_PER_LINE);

async function cartIdOrCreate() {
  const jar = await cookies();
  const existing = jar.get(CART_COOKIE)?.value;
  if (existing) return existing;
  const id = await createCart(await getDb());
  jar.set(CART_COOKIE, id, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
  return id;
}

function toResult(err: unknown): ActionResult {
  if (err instanceof CommerceError) return { ok: false, message: err.message };
  console.error(err);
  return { ok: false, message: 'Something went wrong. Please try again.' };
}

export async function addToCart(sku: string, quantity = 1): Promise<ActionResult> {
  const parsed = z.object({ sku: skuSchema, quantity: qtySchema.min(1) }).safeParse({ sku, quantity });
  if (!parsed.success) return { ok: false, message: 'Invalid product option.' };
  try {
    await addItem(await getDb(), await cartIdOrCreate(), parsed.data.sku, parsed.data.quantity);
    refresh();
    return { ok: true, message: 'Added to cart' };
  } catch (err) {
    return toResult(err);
  }
}

export async function updateCartItem(sku: string, quantity: number): Promise<ActionResult> {
  const parsed = z.object({ sku: skuSchema, quantity: qtySchema }).safeParse({ sku, quantity });
  if (!parsed.success) return { ok: false, message: 'Invalid quantity.' };
  const cartId = (await cookies()).get(CART_COOKIE)?.value;
  if (!cartId) return { ok: false, message: 'Your cart has expired.' };
  try {
    await setQuantity(await getDb(), cartId, parsed.data.sku, parsed.data.quantity);
    refresh();
    return { ok: true };
  } catch (err) {
    return toResult(err);
  }
}

export interface CheckoutState {
  error?: string;
  fieldErrors?: Partial<Record<keyof z.infer<typeof checkoutSchema>, string>>;
  values?: Record<string, string>;
}

export async function placeOrder(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const values = Object.fromEntries(
    [...formData.entries()].filter(([, v]) => typeof v === 'string'),
  ) as Record<string, string>;
  const parsed = checkoutSchema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors: CheckoutState['fieldErrors'] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof typeof fieldErrors;
      fieldErrors[key] ??= issue.message;
    }
    return { fieldErrors, values };
  }

  const jar = await cookies();
  const cartId = jar.get(CART_COOKIE)?.value;
  if (!cartId) return { error: 'Your cart is empty.', values };

  let number: string;
  try {
    // Payment is simulated: a real integration would create a payment intent
    // with the provider here and only place the order once it succeeds.
    const order = await placeOrderCore(await getDb(), cartId, parsed.data);
    number = order.number;
  } catch (err) {
    const result = toResult(err);
    return { error: result.ok ? undefined : result.message, values };
  }
  updateTag('products'); // stock changed
  redirect(`/order/${number}`);
}
