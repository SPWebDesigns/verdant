import { FREE_SHIPPING_THRESHOLD, shippingCost, totals } from './pricing';

describe('pricing', () => {
  it('sums lines and adds standard shipping below the threshold', () => {
    expect(totals([{ unitPrice: 19.99, quantity: 2 }, { unitPrice: 5.5, quantity: 1 }])).toEqual({
      subtotal: 45.48,
      shipping: 6.9,
      total: 52.38,
      remainingForFreeShipping: 29.52,
    });
  });

  it('makes standard shipping free at the threshold', () => {
    expect(shippingCost(FREE_SHIPPING_THRESHOLD, 'standard')).toBe(0);
    expect(shippingCost(FREE_SHIPPING_THRESHOLD - 0.01, 'standard')).toBe(6.9);
  });

  it('always charges for express', () => {
    expect(shippingCost(500, 'express')).toBe(14.9);
  });

  it('charges nothing for an empty cart', () => {
    expect(totals([])).toMatchObject({ subtotal: 0, shipping: 0, total: 0 });
  });
});
