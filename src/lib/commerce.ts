import { and, eq, inArray, sql } from 'drizzle-orm';
import { z } from 'zod';
import type { Db } from '@/db/client';
import { cartItems, carts, orderItems, orders, products, variants } from '@/db/schema';
import { SHIPPING_METHODS, totals, type ShippingMethod } from './pricing';

/**
 * Cart and checkout domain logic. Framework-free on purpose: server actions
 * are thin wrappers around these functions, and the integration tests call
 * them directly against a real (embedded) Postgres.
 */

export class CommerceError extends Error {
  constructor(
    message: string,
    readonly code: 'OUT_OF_STOCK' | 'NOT_FOUND' | 'EMPTY_CART' | 'INVALID',
  ) {
    super(message);
  }
}

export const MAX_QTY_PER_LINE = 10;

export interface CartLine {
  sku: string;
  quantity: number;
  stock: number;
  variantLabel: string;
  unitPrice: number;
  product: { slug: string; name: string; art: typeof products.$inferSelect.art };
}

export async function createCart(db: Db): Promise<string> {
  const [cart] = await db.insert(carts).values({}).returning({ id: carts.id });
  return cart.id;
}

export async function getCartLines(db: Db, cartId: string): Promise<CartLine[]> {
  const rows = await db
    .select({
      sku: cartItems.sku,
      quantity: cartItems.quantity,
      stock: variants.stock,
      variantLabel: variants.label,
      unitPrice: sql<number>`${products.price} + ${variants.priceDelta}`.mapWith(Number),
      product: { slug: products.slug, name: products.name, art: products.art },
    })
    .from(cartItems)
    .innerJoin(variants, eq(variants.sku, cartItems.sku))
    .innerJoin(products, eq(products.slug, variants.productSlug))
    .where(eq(cartItems.cartId, cartId))
    .orderBy(products.name);
  return rows;
}

async function variantStock(db: Db, sku: string) {
  const [v] = await db.select({ stock: variants.stock }).from(variants).where(eq(variants.sku, sku));
  if (!v) throw new CommerceError('That product option no longer exists.', 'NOT_FOUND');
  return v.stock;
}

export async function addItem(db: Db, cartId: string, sku: string, quantity = 1) {
  const stock = await variantStock(db, sku);
  const [existing] = await db
    .select({ quantity: cartItems.quantity })
    .from(cartItems)
    .where(and(eq(cartItems.cartId, cartId), eq(cartItems.sku, sku)));
  const next = (existing?.quantity ?? 0) + quantity;
  if (next > stock) {
    throw new CommerceError(
      stock === 0 ? 'This option is sold out.' : `Only ${stock} left in stock.`,
      'OUT_OF_STOCK',
    );
  }
  const capped = Math.min(next, MAX_QTY_PER_LINE);
  if (existing) {
    await db
      .update(cartItems)
      .set({ quantity: capped })
      .where(and(eq(cartItems.cartId, cartId), eq(cartItems.sku, sku)));
  } else {
    await db.insert(cartItems).values({ cartId, sku, quantity: capped });
  }
}

export async function setQuantity(db: Db, cartId: string, sku: string, quantity: number) {
  const where = and(eq(cartItems.cartId, cartId), eq(cartItems.sku, sku));
  if (quantity <= 0) {
    await db.delete(cartItems).where(where);
    return;
  }
  const stock = await variantStock(db, sku);
  if (quantity > stock) throw new CommerceError(`Only ${stock} left in stock.`, 'OUT_OF_STOCK');
  await db
    .update(cartItems)
    .set({ quantity: Math.min(quantity, MAX_QTY_PER_LINE) })
    .where(where);
}

export const checkoutSchema = z.object({
  email: z.email('Enter a valid email'),
  name: z.string().trim().min(2, 'Enter your full name'),
  address: z.string().trim().min(5, 'Enter your street address'),
  city: z.string().trim().min(2, 'Enter your city'),
  postalCode: z.string().trim().regex(/^[A-Za-z0-9 -]{3,10}$/, 'Enter a valid postal code'),
  country: z.string().trim().min(2, 'Select a country'),
  shippingMethod: z.enum(Object.keys(SHIPPING_METHODS) as [ShippingMethod, ...ShippingMethod[]]),
});
export type CheckoutInput = z.infer<typeof checkoutSchema>;

function orderNumber() {
  return `VRD-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

/**
 * Places an order atomically: locks the variants being bought, re-checks
 * stock, decrements it, writes the order with price snapshots and empties
 * the cart. Either all of it happens or none of it does.
 */
export async function placeOrder(db: Db, cartId: string, input: CheckoutInput) {
  return db.transaction(async (tx) => {
    const lines = await getCartLines(tx as unknown as Db, cartId);
    if (lines.length === 0) throw new CommerceError('Your cart is empty.', 'EMPTY_CART');

    const locked = await tx
      .select({ sku: variants.sku, stock: variants.stock })
      .from(variants)
      .where(inArray(variants.sku, lines.map((l) => l.sku)))
      .for('update');
    for (const line of lines) {
      const stock = locked.find((v) => v.sku === line.sku)?.stock ?? 0;
      if (line.quantity > stock) {
        throw new CommerceError(
          `Sorry, only ${stock} of ${line.product.name} (${line.variantLabel}) left.`,
          'OUT_OF_STOCK',
        );
      }
    }

    for (const line of lines) {
      await tx
        .update(variants)
        .set({ stock: sql`${variants.stock} - ${line.quantity}` })
        .where(eq(variants.sku, line.sku));
    }

    const t = totals(lines, input.shippingMethod);
    const { shippingMethod, ...shipping } = input;
    const [order] = await tx
      .insert(orders)
      .values({
        number: orderNumber(),
        email: input.email,
        shipping,
        shippingMethod,
        subtotal: t.subtotal,
        shippingCost: t.shipping,
        total: t.total,
      })
      .returning();
    await tx.insert(orderItems).values(
      lines.map((l) => ({
        orderId: order.id,
        sku: l.sku,
        name: l.product.name,
        variantLabel: l.variantLabel,
        unitPrice: l.unitPrice,
        quantity: l.quantity,
      })),
    );
    await tx.delete(cartItems).where(eq(cartItems.cartId, cartId));
    return order;
  });
}

export async function getOrder(db: Db, number: string) {
  const [order] = await db.select().from(orders).where(eq(orders.number, number));
  if (!order) return null;
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
  return { ...order, items };
}
