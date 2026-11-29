import { expect, test } from '@playwright/test';

test('public visitor can browse academy pages', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: /speak with clarity/i }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Explore courses' }).click();
  await expect(page).toHaveURL(/\/courses$/);
  await expect(
    page.getByRole('heading', { name: /courses and programmes/i }),
  ).toBeVisible();
});

test('student dashboard route renders', async ({ page }) => {
  await page.goto('/student');
  await expect(
    page.getByRole('heading', { name: /your learning overview/i }),
  ).toBeVisible();
});

test('administrator overview route renders', async ({ page }) => {
  await page.goto('/admin');
  await expect(
    page.getByRole('heading', { name: /platform overview/i }),
  ).toBeVisible();
});
