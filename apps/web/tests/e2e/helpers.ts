import { expect, type Page } from '@playwright/test';

export const accounts = {
  student: { identifier: 'student@cmul.life', password: 'CampusLife2026!' },
  patient: { identifier: 'patient@cmul.life', password: 'CampusLife2026!' },
  visitor: { identifier: 'visitor@cmul.life', password: 'CampusLife2026!' },
  practitioner: { identifier: 'doctor@cmul.life', password: 'CampusLife2026!' },
  admin: { identifier: 'admin@cmul.life', password: 'AdminLife2026!' },
  content_editor: { identifier: 'editor@cmul.life', password: 'CampusLife2026!' },
  moderator: { identifier: 'moderator@cmul.life', password: 'CampusLife2026!' },
} as const;

export type AccountKey = keyof typeof accounts;

export async function loginAs(page: Page, key: AccountKey): Promise<void> {
  await page.goto('/login');
  await page.getByPlaceholder(/you@example.com or/i).fill(accounts[key].identifier);
  await page.getByPlaceholder('••••••••').fill(accounts[key].password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).last().click();
  await page.waitForURL((url) => !url.pathname.startsWith('/login'), { timeout: 20_000 });
}

export async function expectNoPageErrors(page: Page): Promise<void> {
  expect(await page.evaluate(() => (window as any).__cmulPageErrors ?? [])).toEqual([]);
}

export function trackPageErrors(page: Page, errors: string[]): void {
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
}
