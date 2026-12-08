import {
  boolean,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  real,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

export const lightLevel = pgEnum('light_level', ['low', 'medium', 'bright']);
export const careLevel = pgEnum('care_level', ['easy', 'moderate', 'expert']);
export const orderStatus = pgEnum('order_status', ['paid', 'fulfilled', 'cancelled']);

const money = (name: string) => numeric(name, { precision: 10, scale: 2, mode: 'number' });

/** Visual recipe for the procedurally drawn product illustration. */
export interface ProductArt {
  kind: 'monstera' | 'snake' | 'fern' | 'cactus' | 'pothos' | 'fiddle' | 'succulent' | 'palm' | 'zz' | 'pot' | 'can' | 'mister';
  leaf: string;
  pot: string;
  bg: string;
}

export const products = pgTable(
  'products',
  {
    slug: text('slug').primaryKey(),
    name: text('name').notNull(),
    latinName: text('latin_name'),
    category: text('category').notNull(),
    description: text('description').notNull(),
    price: money('price').notNull(),
    compareAtPrice: money('compare_at_price'),
    light: lightLevel('light'),
    care: careLevel('care'),
    petSafe: boolean('pet_safe').notNull().default(false),
    rating: real('rating').notNull(),
    reviewCount: integer('review_count').notNull(),
    featured: boolean('featured').notNull().default(false),
    tags: text('tags').array().notNull().default([]),
    art: jsonb('art').$type<ProductArt>().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('products_category_idx').on(t.category)],
);

export const variants = pgTable(
  'variants',
  {
    sku: text('sku').primaryKey(),
    productSlug: text('product_slug')
      .notNull()
      .references(() => products.slug),
    label: text('label').notNull(),
    priceDelta: money('price_delta').notNull().default(0),
    stock: integer('stock').notNull(),
  },
  (t) => [index('variants_product_idx').on(t.productSlug)],
);

export const carts = pgTable('carts', {
  id: uuid('id').primaryKey().defaultRandom(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const cartItems = pgTable('cart_items', {
  cartId: uuid('cart_id')
    .notNull()
    .references(() => carts.id, { onDelete: 'cascade' }),
  sku: text('sku')
    .notNull()
    .references(() => variants.sku),
  quantity: integer('quantity').notNull(),
}, (t) => [index('cart_items_cart_idx').on(t.cartId)]);

export interface ShippingAddress {
  name: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

export const orders = pgTable('orders', {
  id: uuid('id').primaryKey().defaultRandom(),
  number: text('number').notNull().unique(),
  email: text('email').notNull(),
  status: orderStatus('status').notNull().default('paid'),
  shipping: jsonb('shipping').$type<ShippingAddress>().notNull(),
  shippingMethod: text('shipping_method').notNull(),
  subtotal: money('subtotal').notNull(),
  shippingCost: money('shipping_cost').notNull(),
  total: money('total').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const orderItems = pgTable('order_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  orderId: uuid('order_id')
    .notNull()
    .references(() => orders.id, { onDelete: 'cascade' }),
  sku: text('sku').notNull(),
  name: text('name').notNull(),
  variantLabel: text('variant_label').notNull(),
  unitPrice: money('unit_price').notNull(),
  quantity: integer('quantity').notNull(),
});

export type Product = typeof products.$inferSelect;
export type Variant = typeof variants.$inferSelect;
export type Light = (typeof lightLevel.enumValues)[number];
export type Care = (typeof careLevel.enumValues)[number];
