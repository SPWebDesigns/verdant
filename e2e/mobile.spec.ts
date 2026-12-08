import { expect, test } from '@playwright/test';

test('mobile: home → category → product → add to cart', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Succulents & cacti →' }).click();
  await expect(page).toHaveURL(/category=Succulents/);
  await page.getByRole('link', { name: 'Echeveria Trio' }).click();
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByTestId('cart-count')).toHaveText('1');
});
