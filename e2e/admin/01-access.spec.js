// frontend/e2e/admin/01-access.spec.js
import { test, expect } from '@playwright/test';
import {
  ADMIN_SIDEBAR_URLS,
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  BACKEND_URL,
  loginAdmin,
} from './adminTestHelper.js';

test.describe('Admin Suite 01: Access, Security & Authentication', () => {
  test('every sidebar route redirects to /admin/login without a session', async ({ page }) => {
    for (const url of ADMIN_SIDEBAR_URLS) {
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      await page.waitForURL(/\/admin\/login(\?.*)?/);
      expect(page.url()).toContain('/admin/login');
    }
  });

  test('browser API calls without session return 401', async ({ request }) => {
    const protectedEndpoints = [
      '/api/auth/me',
      '/api/admin/stats',
      '/api/admin/subjects',
      '/api/admin/notices',
      '/api/admin/messages',
      '/api/admin/resources',
      '/api/admin/settings',
      '/api/admin/analytics/summary',
      '/api/admin/audit',
      '/api/admin/health/content',
      '/api/admin/health/system',
    ];

    for (const endpoint of protectedEndpoints) {
      const res = await request.get(`${BACKEND_URL}${endpoint}`);
      expect(res.status(), `Endpoint ${endpoint} must require authentication`).toBe(401);
    }
  });

  test('login with wrong password displays error message', async ({ page }) => {
    await page.goto('/admin/login', { waitUntil: 'domcontentloaded' });
    await page.locator('#admin-email').fill(ADMIN_EMAIL);
    await page.locator('#admin-password').fill('WrongPassword123!');
    await page.locator('button[type="submit"]').click();

    // Error alert must appear
    const alert = page.locator('form [role="alert"]').first();
    await expect(alert).toBeVisible({ timeout: 5000 });
    const text = await alert.textContent();
    expect(text?.toLowerCase()).toContain('invalid email or password');
    expect(page.url()).toContain('/admin/login');
  });

  test('login with valid credentials reaches dashboard and session is HttpOnly', async ({ page }) => {
    await loginAdmin(page);

    // Verify reached dashboard
    expect(page.url()).toContain('/admin');
    await expect(page.locator('h1, header, main').first()).toBeVisible();

    // HttpOnly cookie verification: token should NOT be accessible to document.cookie in JS
    const clientCookies = await page.evaluate(() => document.cookie);
    expect(clientCookies).not.toContain('token=');
  });

  test('logout clears session and redirects to /admin/login', async ({ page }) => {
    await loginAdmin(page);

    // Click profile or logout button
    const profileBtn = page.locator('button[aria-label="User profile menu"]');
    if (await profileBtn.isVisible()) {
      await profileBtn.click();
      await page.waitForTimeout(200);
      const logoutItem = page.locator('[role="menuitem"]:has-text("Logout"), button:has-text("Logout")').first();
      await logoutItem.click();
    } else {
      const logoutBtn = page.locator('button:has-text("Logout"), button:has(svg.lucide-log-out)').first();
      await logoutBtn.click();
    }

    await page.waitForURL(/\/admin\/login/);
    expect(page.url()).toContain('/admin/login');

    // Visiting /admin now redirects to /admin/login
    await page.goto('/admin');
    await page.waitForURL(/\/admin\/login/);
    expect(page.url()).toContain('/admin/login');
  });

  test('public pages have no links to /admin and /admin has noindex', async ({ page, request }) => {
    // 1. Verify no public page links to /admin
    const publicPages = ['/', '/notes', '/resources', '/support', '/about-us'];
    for (const p of publicPages) {
      await page.goto(p, { waitUntil: 'domcontentloaded' });
      const adminLinks = await page.evaluate(() => {
        return Array.from(document.querySelectorAll('a[href]'))
          .map((a) => a.getAttribute('href'))
          .filter((h) => h && h.toLowerCase().includes('/admin'));
      });
      expect(adminLinks, `Public page ${p} should not leak admin link`).toEqual([]);
    }

    // 2. Verify robots noindex meta tag
    await page.goto('/admin/login', { waitUntil: 'domcontentloaded' });
    const robotsMeta = page.locator('meta[name="robots"]');
    const content = await robotsMeta.getAttribute('content');
    expect(content?.toLowerCase()).toContain('noindex');

    // 3. Verify X-Robots-Tag header on /admin/login
    const res = await request.get('http://localhost:3100/admin/login');
    const xRobotsTag = res.headers()['x-robots-tag'];
    expect(xRobotsTag?.toLowerCase()).toContain('noindex');
  });
});
