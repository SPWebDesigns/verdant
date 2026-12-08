import { expect, test } from '@playwright/test';

test('browse, filter and open a product', async ({ page }) => {
  await page.goto('/shop');
  const count = page.getByTestId('result-count');
  const all = Number((await count.textContent())!.split(' ')[0]);

  await page.getByRole('link', { name: '🐾 Pet safe only' }).click();
  await expect(page).toHaveURL(/petSafe=true/);
  await expect(count).not.toHaveText(`${all} products`);
  for (const card of await page.getByTestId('product-card').all()) {
    await expect(card.getByText('Pet safe')).toBeVisible();
  }

  await page.getByLabel('Sort').selectOption('price-asc');
  await expect(page).toHaveURL(/sort=price-asc/);
  const prices = await page.getByTestId('product-card').locator('.tabular-nums').first().allTextContents();
  expect(prices.length).toBeGreaterThan(0);

  await page.getByRole('link', { name: 'Boston Fern' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Boston Fern' })).toBeVisible();
  await expect(page.getByLabel('Large · 24 cm pot')).toBeDisabled(); // sold out
});

test('add to cart, adjust quantity and check out', async ({ page }) => {
  await page.goto('/products/snake-plant-laurentii');
  await page.getByText('Medium · 17 cm pot').click();
  await expect(page.getByTestId('price')).toHaveText('$44.00');
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByRole('status')).toContainText('Added to cart');
  await expect(page.getByTestId('cart-count')).toHaveText('1');

  await page.getByRole('link', { name: 'View cart' }).click();
  const line = page.getByTestId('cart-line');
  await expect(line).toHaveCount(1);
  await line.getByRole('button', { name: /Increase quantity/ }).click();
  await expect(line.getByTestId('line-total')).toHaveText('$88.00');
  await expect(page.getByText(/unlocked free standard shipping/)).toBeVisible();

  await page.getByRole('link', { name: 'Checkout' }).click();
  await page.getByRole('button', { name: /Place order/ }).click();
  await expect(page.getByText('Enter a valid email')).toBeVisible();

  await page.getByLabel('Email').fill('lucia@example.com');
  await page.getByLabel('Full name').fill('Lucía Fernández');
  await page.getByLabel('Street address').fill('Av. Corrientes 1234');
  await page.getByLabel('City').fill('Buenos Aires');
  await page.getByLabel('Postal code').fill('C1043');
  await page.getByLabel(/Express/).check();
  // Visited routes stay mounted (hidden) for instant back-navigation, so scope to what's visible.
  await expect(page.getByTestId('order-total').filter({ visible: true })).toHaveText('$102.90');
  await page.getByRole('button', { name: /Place order/ }).click();

  await expect(page).toHaveURL(/\/order\/VRD-/);
  await expect(page.getByRole('heading', { name: 'Thank you, Lucía!' })).toBeVisible();
  await expect(page.getByText('2 × Snake Plant Laurentii')).toBeVisible();
  await expect(page.getByTestId('cart-count')).toHaveText('0');
});

test('natural-language search applies the right filters', async ({ page }) => {
  await page.goto('/');
  const hero = page.getByRole('main').getByRole('search');
  await hero.getByRole('searchbox').fill('pet safe plant for a dark bathroom under $40');
  await hero.getByRole('button', { name: 'Search' }).click();

  const understood = page.getByTestId('interpretation');
  await expect(understood.getByRole('list', { name: 'Applied filters' })).toContainText('Pet safe');
  await expect(understood).toContainText('Low light');
  await expect(understood).toContainText('Up to $40');
  await expect(page.getByRole('link', { name: 'Parlor Palm' })).toBeVisible();
});

test('unknown products render the not-found page', async ({ page }) => {
  // Streaming responses commit a 200 before notFound() resolves; Next adds a noindex tag instead.
  await page.goto('/products/plastic-plant');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await expect(page.getByText('This page has wilted')).toBeVisible();
});
