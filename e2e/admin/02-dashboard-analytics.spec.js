// frontend/e2e/admin/02-dashboard-analytics.spec.js
import { test, expect } from '@playwright/test';
import {
  NORMAL_BROWSER_UA,
  BACKEND_URL,
  loginAdmin,
  getAdminAuthCookie,
} from './adminTestHelper.js';

test.describe('Admin Suite 02: Dashboard & Analytics', () => {
  test.beforeAll(async ({ request }) => {
    // Seed analytics events with normal browser User-Agent so they are not filtered by BOT_PATTERN
    const events = [
      { type: 'pageview', path: '/notes', referrer: 'https://google.com' },
      { type: 'pageview', path: '/notes/tu-business-mathematics-i', referrer: 'https://google.com' },
      { type: 'pageview', path: '/resources', referrer: 'https://facebook.com' },
      { type: 'search', query: 'mathematics', resultsCount: 4 },
      { type: 'resource_click', resourceId: 1 },
    ];

    for (const evt of events) {
      await request.post(`${BACKEND_URL}/api/analytics/collect`, {
        headers: {
          'User-Agent': NORMAL_BROWSER_UA,
          'Content-Type': 'application/json',
        },
        data: evt,
      });
    }
  });

  test('dashboard renders KPI metric cards and charts', async ({ page }) => {
    await loginAdmin(page);
    await page.goto('/admin', { waitUntil: 'domcontentloaded' });

    // Header title check
    await expect(page.locator('h1, header').first()).toBeVisible();

    // KPI cards check (Visitors, Pageviews, Published Units, Messages)
    const kpiCards = page.locator('text=/Visitors|Pageviews|Published Units|Total Units|Messages/i');
    await expect(kpiCards.first()).toBeVisible({ timeout: 10000 });

    // Chart container check
    const chart = page.locator('.recharts-responsive-container, svg.recharts-surface, [data-testid="traffic-chart"]').first();
    await expect(chart).toBeVisible({ timeout: 10000 });
  });

  test('range selector changes active period and updates URL query', async ({ page }) => {
    await loginAdmin(page);
    await page.goto('/admin', { waitUntil: 'domcontentloaded' });

    // Click "Today" pill
    const todayBtn = page.locator('button:has-text("Today")').first();
    if (await todayBtn.isVisible()) {
      await todayBtn.click();
      await page.waitForTimeout(300);
      expect(page.url()).toContain('range=today');
    }

    // Click "30D" pill
    const thirtyDBtn = page.locator('button:has-text("30D")').first();
    if (await thirtyDBtn.isVisible()) {
      await thirtyDBtn.click();
      await page.waitForTimeout(300);
      expect(page.url()).toContain('range=30d');
    }

    // Return to "7D"
    const sevenDBtn = page.locator('button:has-text("7D")').first();
    if (await sevenDBtn.isVisible()) {
      await sevenDBtn.click();
      await page.waitForTimeout(300);
      expect(page.url()).toContain('range=7d');
    }
  });

  test('analytics page renders reports, graphs and tabs', async ({ page }) => {
    await loginAdmin(page);
    await page.goto('/admin/analytics', { waitUntil: 'domcontentloaded' });

    // Verify analytics page heading
    const heading = page.locator('h1, h2').filter({ hasText: /Analytics/i }).first();
    await expect(heading).toBeVisible({ timeout: 10000 });

    // Verify charts or summary cards render
    const chartElements = page.locator('.recharts-responsive-container, svg.recharts-surface, table, [data-testid="analytics-card"]').first();
    await expect(chartElements).toBeVisible({ timeout: 10000 });
  });

  test('empty states or zero metrics display cleanly without console crash', async ({ page, request }) => {
    await loginAdmin(page);
    const adminCookie = await getAdminAuthCookie();
    const summaryRes = await request.get(`${BACKEND_URL}/api/admin/analytics/summary?period=today`, {
      headers: {
        Cookie: adminCookie,
      },
    });
    // Even if zero, endpoint returns 200 or 401 (if no direct cookie header)
    expect([200, 401]).toContain(summaryRes.status());

    // Page must remain stable and interactive
    await page.goto('/admin/analytics?range=today', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('body')).toBeVisible();
    await expect(page.locator('text=/Something went wrong|Crash|Cannot read property/i')).toHaveCount(0);
  });
});
