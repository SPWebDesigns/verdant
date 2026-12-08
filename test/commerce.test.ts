import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { eq } from 'drizzle-orm';
import path from 'node:path';
import * as schema from '@/db/schema';
import { seed } from '@/db/seed';
import type { Db } from '@/db/client';
import {
  addItem,
  CommerceError,
  createCart,
  getCartLines,
  getOrder,
  placeOrder,
  setQuantity,
  type CheckoutInput,
} from '@/lib/commerce';

/** Integration tests against a real Postgres engine (PGlite), with real migrations and seed data. */
let db: Db;

beforeAll(async () => {
  const lite = drizzle(new PGlite('memory://'), { schema });
  await migrate(lite, { migrationsFolder: path.resolve(import.meta.dirname, '../drizzle') });
  await seed(lite);
  db = lite as unknown as Db;
}, 30_000);

const stockOf = async (sku: string) =>
  (await db.select({ stock: schema.variants.stock }).from(schema.variants).where(eq(schema.variants.sku, sku)))[0].stock;

const checkout: CheckoutInput = {
  email: 'lucia@example.com',
  name: 'Lucía Fernández',
  address: 'Av. Corrientes 1234',
  city: 'Buenos Aires',
  postalCode: 'C1043',
  country: 'Argentina',
  shippingMethod: 'standard',
};

describe('cart', () => {
  it('adds items, merges repeats and prices variants', async () => {
    const cart = await createCart(db);
    await addItem(db, cart, 'MON-M');
    await addItem(db, cart, 'MON-M', 2);
    const [line] = await getCartLines(db, cart);
    expect(line).toMatchObject({ sku: 'MON-M', quantity: 3, unitPrice: 57, variantLabel: 'Medium · 17 cm pot' });
    expect(line.product.name).toBe('Monstera Deliciosa');
  });

  it('refuses sold-out options', async () => {
    const cart = await createCart(db);
    await expect(addItem(db, cart, 'FRN-L')).rejects.toMatchObject({ code: 'OUT_OF_STOCK' });
  });

  it('refuses more than available stock', async () => {
    const cart = await createCart(db);
    await expect(addItem(db, cart, 'FIG-L', 4)).rejects.toThrow('Only 3 left in stock.');
  });

  it('removes a line when quantity is set to 0', async () => {
    const cart = await createCart(db);
    await addItem(db, cart, 'SNK-S');
    await setQuantity(db, cart, 'SNK-S', 0);
    expect(await getCartLines(db, cart)).toHaveLength(0);
  });
});

describe('placeOrder', () => {
  it('creates the order, snapshots prices, decrements stock and empties the cart', async () => {
    const cart = await createCart(db);
    const before = await stockOf('PTH-S');
    await addItem(db, cart, 'PTH-S', 2);
    await addItem(db, cart, 'CAN-1');

    const order = await placeOrder(db, cart, checkout);

    expect(order.number).toMatch(/^VRD-[A-Z0-9]{6}$/);
    expect(order.subtotal).toBe(19 * 2 + 42);
    expect(order.shippingCost).toBe(0); // over the free-shipping threshold
    expect(await stockOf('PTH-S')).toBe(before - 2);
    expect(await getCartLines(db, cart)).toHaveLength(0);

    const saved = await getOrder(db, order.number);
    expect(saved?.items.map((i) => [i.sku, i.quantity])).toEqual(
      expect.arrayContaining([['PTH-S', 2], ['CAN-1', 1]]),
    );
  });

  it('rolls back everything if any line is out of stock', async () => {
    const a = await createCart(db);
    const b = await createCart(db);
    await addItem(db, a, 'HAW-S', 1);
    await addItem(db, a, 'CAL-L', 2);
    await addItem(db, b, 'CAL-L', 2);
    await placeOrder(db, b, checkout); // b buys the last two

    const hawBefore = await stockOf('HAW-S');
    await expect(placeOrder(db, a, checkout)).rejects.toBeInstanceOf(CommerceError);
    expect(await stockOf('HAW-S')).toBe(hawBefore); // untouched
    expect(await getCartLines(db, a)).toHaveLength(2); // cart preserved
  });

  it('rejects an empty cart', async () => {
    await expect(placeOrder(db, await createCart(db), checkout)).rejects.toMatchObject({ code: 'EMPTY_CART' });
  });
});
