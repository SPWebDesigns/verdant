import 'server-only';
import { cookies } from 'next/headers';
import { io } from 'next/cache';
import { getDb } from '@/db/client';
import { getCartLines } from './commerce';

export const CART_COOKIE = 'verdant_cart';

/** Reads the visitor's cart. Request-specific, so callers render inside <Suspense>. */
export async function getCart() {
  const cartId = (await cookies()).get(CART_COOKIE)?.value;
  if (!cartId) return { cartId: null, lines: [] };
  // Per-request DB read; tells Next not to evaluate it while building the static shell.
  await io();
  const lines = await getCartLines(await getDb(), cartId);
  return { cartId, lines };
}
