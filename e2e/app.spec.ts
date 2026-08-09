import { expect, test } from '@playwright/test';

test('landing, reader, and article render', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Limarr', exact: true })).toBeVisible();

  await page.getByRole('link', { name: 'Browse published work' }).click();
  await expect(page).toHaveURL('/read');
  await expect(page.getByRole('heading', { name: 'The architecture of dreams' })).toBeVisible();

  await page.getByRole('link', { name: /The architecture of dreams/ }).click();
  await expect(page.getByRole('heading', { name: 'The architecture of dreams' })).toBeVisible();
  await page.getByRole('button', { name: 'Large font' }).click();
  await expect(page.locator('.rd-article-body.fs-2')).toBeVisible();
});

test('auth guard and workspace proposal comments work with mocks', async ({ page }) => {
  await page.goto('/app');
  await expect(page).toHaveURL(/\/login\?redirectTo=/);

  await page.getByLabel('Email').fill('amara@example.com');
  await page.getByLabel('Password').fill('password123');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page).toHaveURL(/\/app\/doc-dreams/);

  await page.getByRole('link', { name: 'Proposals' }).click();
  await page.getByRole('button', { name: /2 · 1 resolved/ }).click();
  await expect(page.getByText('The rougher wording is stronger')).toBeVisible();
  await page.getByPlaceholder('Add a comment...').fill('This keeps the discussion attached.');
  await page.getByRole('button', { name: 'Post' }).click();
  await expect(page.getByText('This keeps the discussion attached.')).toBeVisible();
});

test('versions and contributors surfaces render', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('amara@example.com');
  await page.getByLabel('Password').fill('password123');
  await page.getByRole('button', { name: 'Log in' }).click();

  await page.getByRole('link', { name: 'Versions', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Versions' })).toBeVisible();
  await page.getByRole('button', { name: 'View diff' }).first().click();
  await page.getByRole('button', { name: 'Side by side' }).click();
  await expect(page.locator('.diff-pane.active .diff-split')).toBeVisible();

  await page.getByRole('link', { name: 'Contributors' }).click();
  await page.getByPlaceholder('name@example.com').fill('new@example.com');
  await page.getByRole('button', { name: 'Invite' }).click();
  await expect(page.getByText('new@example.com')).toBeVisible();
});
