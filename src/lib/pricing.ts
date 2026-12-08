export const SHIPPING_METHODS = {
  standard: { label: 'Standard', eta: '3–5 business days', price: 6.9 },
  express: { label: 'Express', eta: '1–2 business days', price: 14.9 },
} as const;
export type ShippingMethod = keyof typeof SHIPPING_METHODS;

export const FREE_SHIPPING_THRESHOLD = 75;

export interface PricedLine {
  unitPrice: number;
  quantity: number;
}

const round = (n: number) => Math.round(n * 100) / 100;

export function subtotal(lines: PricedLine[]): number {
  return round(lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0));
}

/** Standard shipping is free above the threshold; express always costs extra. */
export function shippingCost(sub: number, method: ShippingMethod): number {
  if (sub === 0) return 0;
  if (method === 'standard' && sub >= FREE_SHIPPING_THRESHOLD) return 0;
  return SHIPPING_METHODS[method].price;
}

export function totals(lines: PricedLine[], method: ShippingMethod = 'standard') {
  const sub = subtotal(lines);
  const shipping = shippingCost(sub, method);
  return {
    subtotal: sub,
    shipping,
    total: round(sub + shipping),
    remainingForFreeShipping: round(Math.max(0, FREE_SHIPPING_THRESHOLD - sub)),
  };
}

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const formatPrice = (n: number) => usd.format(n);
