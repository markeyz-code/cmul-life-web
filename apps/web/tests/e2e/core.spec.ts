import { expect, test } from '@playwright/test';
import { loginAs } from './helpers';

test.describe('CMUL Life core flows', () => {
  test('landing and public guide communicate the educational boundary', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Med school is hard');
    await expect(page.getByText('Educational only.')).toBeVisible();
    await page.goto('/guide');
    await expect(page.getByRole('heading', { name: /Where do I go for/i })).toBeVisible();
    await page.getByPlaceholder(/Try “records”/i).fill('records');
    await expect(page.getByText('Records & Registration').first()).toBeVisible();
    await expect(page.getByText(/verify with official/i).first()).toBeVisible();
    await page.goto('/medilag');
    await expect(page.getByRole('heading', { name: /Medilag/i }).first()).toBeVisible();
    await expect(page.getByText(/Fictional vignettes/i).first()).toBeVisible();
    await expect(page.getByRole('link', { name: /Official CMUL history/i }).first()).toBeVisible();
    await page.goto('/privacy');
    await expect(page.getByRole('heading', { name: /Privacy, without the haze/i })).toBeVisible();
  });

  test('landing scroll stacks cards and runs the quest HUD', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto('/');
    await page.locator('#how').evaluate((element) => element.scrollIntoView({ behavior: 'instant', block: 'start' }));
    await page.waitForTimeout(300);
    await page.mouse.wheel(0, 90);
    await page.waitForTimeout(500);
    const howTop = await page.locator('#how').evaluate((element) => Math.round(element.getBoundingClientRect().top));
    expect(howTop).toBeGreaterThanOrEqual(70);
    expect(howTop).toBeLessThanOrEqual(80);
    await expect(page.locator('.landing-quest')).toBeVisible();
    await expect(page.locator('.landing-quest')).toContainText('Inside the game');
    await page.getByRole('button', { name: /go to next landing zone/i }).click();
    await expect(page.locator('.landing-quest')).toContainText('Pick your run');
  });

  test('mobile navigation fills the screen without pushing the page down', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const heading = page.getByRole('heading', { level: 1 });
    const before = await heading.boundingBox();
    await page.getByRole('button', { name: 'Open navigation' }).click();
    const menu = page.locator('#landing-mobile-menu');
    await expect(menu).toBeVisible();
    const box = await menu.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(389);
    expect(box?.height).toBeGreaterThanOrEqual(843);
    const after = await heading.boundingBox();
    expect(after?.y).toBe(before?.y);
    await expect(page.getByRole('link', { name: /play modes/i }).last()).toBeVisible();
    await page.getByRole('dialog', { name: 'Site navigation' }).getByRole('button', { name: 'Close navigation' }).click();
    await expect(menu).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Open navigation' })).toBeVisible();
  });

  test('auth split screen keeps the side panel fixed while the form scrolls', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 700 });
    await page.goto('/login?mode=signup');
    const aside = page.locator('aside');
    const main = page.locator('main');
    await expect(aside).toBeVisible();
    await expect(main).toBeVisible();
    const before = await page.evaluate(() => {
      const asideEl = document.querySelector('aside')!;
      return { asideTop: asideEl.getBoundingClientRect().top, pageScroll: window.scrollY };
    });
    await main.evaluate((element) => {
      element.scrollTop = element.scrollHeight;
    });
    await page.waitForTimeout(150);
    const after = await page.evaluate(() => {
      const asideEl = document.querySelector('aside')!;
      const mainEl = document.querySelector('main')!;
      return {
        asideTop: asideEl.getBoundingClientRect().top,
        pageScroll: window.scrollY,
        mainScroll: mainEl.scrollTop,
      };
    });
    expect(after.pageScroll).toBe(0);
    expect(after.asideTop).toBe(before.asideTop);
    expect(after.mainScroll).toBeGreaterThan(0);
  });

  test('student can load the live map and student desk', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await loginAs(page, 'student');
    await expect(page).toHaveURL(/\/play/);
    await expect(page.locator('canvas')).toBeVisible();
    await expect(page.getByText('CMUL / LUTH Main Gate').first()).toBeVisible();
    await page.getByRole('link', { name: 'Student desk' }).click();
    await expect(page.getByRole('heading', { name: /MBBS 400/i })).toBeVisible();
    await expect(page.getByText(/Today.s timetable/i)).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('student can take a server-scored quiz', async ({ page }) => {
    await loginAs(page, 'student');
    await page.goto('/quiz');
    await page.getByRole('button', { name: /Quick 10-question drill/i }).click();
    await expect(page).toHaveURL(/\/quiz\/play\//);
    await expect(page.getByText('Question 1 of 10')).toBeVisible();
    for (let index = 0; index < 10; index += 1) {
      await page.locator('button[aria-pressed]').first().click();
      const next = page.getByRole('button', { name: 'Next', exact: true });
      if (await next.count()) await next.click();
      else break;
    }
    await page.getByRole('button', { name: /Submit attempt/i }).click();
    await page.getByRole('button', { name: 'Submit', exact: true }).click();
    await expect(page.getByText(/attempt complete/i)).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText(/of 10 correct/i)).toBeVisible();
    await expect(page.getByText(/Results are in-game only/i)).toBeVisible();
  });

  test('patient can start a wayfinding journey on the shared map', async ({ page }) => {
    await loginAs(page, 'patient');
    // Clear any journey left by an earlier test run, using the API so the test is deterministic.
    await page.evaluate(async () => {
      const session = JSON.parse(localStorage.getItem('cmul-life.session.v1') || '{}');
      const headers = { Authorization: `Bearer ${session.accessToken}`, 'Content-Type': 'application/json' };
      const active = await fetch('http://localhost:4310/api/journeys/active', { headers }).then((res) => res.json());
      if (active.active && active.run) {
        await fetch(`http://localhost:4310/api/journeys/runs/${active.run.id}/abandon`, { method: 'POST', headers });
      }
    });
    await page.goto('/journeys');
    const card = page.locator('article').filter({ hasText: 'New outpatient card' }).first();
    await card.getByRole('button', { name: /Start journey/i }).click();
    await expect(page).toHaveURL(/\/play/);
    await expect(page.getByText('Active journey')).toBeVisible();
    await expect(page.getByText('Ask at the information desk').first()).toBeVisible();
    await page.getByRole('button', { name: /Set waypoint/i }).click();
    await expect(page.locator('canvas')).toBeVisible();
    await page.evaluate(async () => {
      const session = JSON.parse(localStorage.getItem('cmul-life.session.v1') || '{}');
      const headers = { Authorization: `Bearer ${session.accessToken}`, 'Content-Type': 'application/json' };
      const active = await fetch('http://localhost:4310/api/journeys/active', { headers }).then((res) => res.json());
      if (active.active && active.run) {
        await fetch(`http://localhost:4310/api/journeys/runs/${active.run.id}/abandon`, { method: 'POST', headers });
      }
    });
  });

  test('hospital mode shows a populated cast and opens a safe conversation', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await loginAs(page, 'patient');
    await expect(page).toHaveURL(/\/play/);
    await expect(page.getByText(/Hospital mode · sample Nigerian hospital life/i)).toBeVisible();
    await expect(page.getByText(/50 characters · tap a person/i)).toBeVisible();
    await page.getByRole('button', { name: /Route me to OPD/i }).click();
    const mapSidebar = page.locator('aside').last();
    await expect(mapSidebar.getByText(/Hospital pulse/i)).toBeVisible({ timeout: 10_000 });
    await mapSidebar.getByRole('button', { name: /Nurse Blessing Okafor/i }).click();
    await expect(page.getByText('LIFE-SIM CONVERSATION')).toBeVisible();
    await expect(page.getByText(/This is a fictional character in an educational scene/i)).toBeVisible();
    await page.getByRole('button', { name: /Where should I wait/i }).click();
    await expect(page.getByText(/Wait in the outpatient waiting area/i)).toBeVisible({ timeout: 10_000 });
    expect(errors).toEqual([]);
  });

  test('new user can create a character and enter the world', async ({ page }) => {
    const unique = Date.now().toString(36);
    await page.goto('/login?mode=signup');
    await page.getByPlaceholder('e.g. Tola A.').fill(`E2E ${unique}`);
    await page.locator('input[type=email]').fill(`e2e-${unique}@example.com`);
    await page.locator('input[autocomplete=new-password]').fill('E2EPlayer2026!');
    await page.locator('input[type=checkbox]').nth(0).check();
    await page.locator('input[type=checkbox]').nth(1).check();
    await page.getByRole('button', { name: 'Create account', exact: true }).last().click();
    await expect(page).toHaveURL(/\/onboarding/);
    await page.getByRole('button', { name: /Continue as Medical Student/i }).click();
    await page.getByRole('button', { name: /Next: create your look/i }).click();
    await expect(page.getByText('Photo portrait')).toBeVisible();
    await expect(page.getByRole('button', { name: /Add photo/i })).toBeVisible();
    await page.getByRole('button', { name: /Review character/i }).click();
    await page.getByRole('button', { name: /Enter CMUL Life/i }).click();
    await expect(page).toHaveURL(/\/play/, { timeout: 20_000 });
    await expect(page.locator('canvas')).toBeVisible();
    await expect(page.getByText(/LV 1 · STUDENT/i).first()).toBeVisible();
  });

  test('two players exchange filtered multiplayer chat', async ({ browser }) => {
    const contextA = await browser.newContext();
    const contextB = await browser.newContext();
    const pageA = await contextA.newPage();
    const pageB = await contextB.newPage();
    await loginAs(pageA, 'student');
    await loginAs(pageB, 'patient');
    await pageA.goto('/play');
    await pageB.goto('/play');
    await pageA.getByRole('tab', { name: 'Campus chat' }).click();
    await pageB.getByRole('tab', { name: 'Campus chat' }).click();
    const message = `e2e chat ${Date.now()}`;
    await pageA.getByRole('textbox', { name: 'Chat message', exact: true }).fill(message);
    await pageA.getByRole('button', { name: 'Send chat message' }).click();
    await expect(pageB.getByText(message)).toBeVisible({ timeout: 20_000 });
    await expect(pageA.getByText(message).first()).toBeVisible();
    await contextA.close();
    await contextB.close();
  });

  test('sign out clears the session and allows a different account', async ({ page }) => {
    await loginAs(page, 'student');
    await expect(page.getByText('Tola Adebayo').first()).toBeVisible();
    await page.locator('aside').first().getByRole('button', { name: /Sign out/i }).click();
    await expect(page).toHaveURL(/\/login/);
    await page.getByPlaceholder(/you@example.com or/i).fill('patient@cmul.life');
    await page.getByPlaceholder('••••••••').fill('CampusLife2026!');
    await page.getByRole('button', { name: 'Sign in', exact: true }).last().click();
    await expect(page).toHaveURL(/\/play/);
    await expect(page.getByText('Ngozi Okafor').first()).toBeVisible();
  });

  test('optional photo portrait stays local and can be cropped', async ({ page }) => {
    await loginAs(page, 'student');
    await page.goto('/settings');
    const tinyPng = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Zl1sAAAAASUVORK5CYII=',
      'base64',
    );
    await page.locator('input[type=file]').setInputFiles({ name: 'portrait.png', mimeType: 'image/png', buffer: tinyPng });
    await expect(page.getByText('Crop your portrait')).toBeVisible();
    await page.getByRole('button', { name: /Use this portrait/i }).click();
    await expect(page.getByText(/Portrait saved on this device/i)).toBeVisible({ timeout: 10_000 });
    const saved = await page.evaluate(() => Object.keys(localStorage).some((key) => key.startsWith('cmul.portrait.v1.')));
    expect(saved).toBe(true);
    await expect(page.getByAltText('Player portrait').first()).toBeVisible();
  });

  test('content editor receives the restricted CMS navigation', async ({ page }) => {
    await loginAs(page, 'content_editor');
    await expect(page).toHaveURL(/\/admin\/map/);
    await expect(page.getByRole('heading', { name: /Map & zones/i })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Analytics' })).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Moderation' })).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Quiz bank' })).toBeVisible();
  });

  test('admin can open analytics, map CMS and moderation', async ({ page }) => {
    await loginAs(page, 'admin');
    await expect(page).toHaveURL(/\/admin/);
    await expect(page.getByRole('heading', { name: /What the campus is doing/i })).toBeVisible();
    await expect(page.getByText(/Most-failed navigation steps/i)).toBeVisible();
    await page.getByRole('link', { name: 'Map & zones' }).click();
    await expect(page.getByRole('heading', { name: /Map & zones/i })).toBeVisible();
    await expect(page.getByText('CMUL / LUTH Main Gate').first()).toBeVisible();
    await page.getByRole('link', { name: 'Moderation' }).click();
    await expect(page.getByRole('heading', { name: /Keep campus usable/i })).toBeVisible();
    await expect(page.getByText('Sample report for the moderator demo')).toBeVisible();
  });
});
