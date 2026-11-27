// frontend/e2e/admin/07-quality-a11y.spec.js
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {
  ADMIN_SIDEBAR_URLS,
  loginAdmin,
} from './adminTestHelper.js';

test.describe('Admin Suite 07: Quality, Responsive Layout & Accessibility', () => {
  test('no console errors and no unexpected failed network requests across key admin pages', async ({
    page,
  }) => {
    const consoleErrors = [];
    const failedRequests = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        // Ignore expected browser noise, favicon, dev tools notices or font CORS if any
        if (
          !text.includes('favicon.ico') &&
          !text.includes('net::ERR_ABORTED') &&
          !text.includes('Failed to load resource: the server responded with a status of 401') &&
          !text.includes('Download the React DevTools') &&
          !text.includes('[Fast Refresh]')
        ) {
          consoleErrors.push(text);
        }
      }
    });

    page.on('pageerror', (err) => {
      consoleErrors.push(err.message);
    });

    page.on('requestfailed', (req) => {
      const failure = req.failure();
      if (
        failure &&
        failure.errorText !== 'net::ERR_ABORTED' &&
        !req.url().includes('favicon.ico') &&
        !req.url().includes('hot-reloader') &&
        !req.url().includes('_next/webpack-hmr')
      ) {
        failedRequests.push(`${req.method()} ${req.url()} (${failure.errorText})`);
      }
    });

    await loginAdmin(page);

    const testRoutes = [
      '/admin',
      '/admin/subjects',
      '/admin/resources',
      '/admin/notices',
      '/admin/messages',
      '/admin/settings',
      '/admin/analytics',
      '/admin/covers',
      '/admin/site/content',
    ];

    for (const route of testRoutes) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(500);
      expect(page.url()).toContain(route);
    }

    expect(consoleErrors, `Found console errors on admin pages:\n${consoleErrors.join('\n')}`).toEqual([]);
    expect(failedRequests, `Found failed network requests on admin pages:\n${failedRequests.join('\n')}`).toEqual([]);
  });

  test('admin pages are responsive at 375px mobile and 1280px desktop viewports', async ({
    page,
  }) => {
    await loginAdmin(page);

    // 1. Check 375px (mobile viewport)
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/admin', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(400);

    // Verify page rendered and no extreme horizontal page overflow
    const hasHorizontalScroll = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth + 5;
    });
    expect(hasHorizontalScroll).toBe(false);

    // Mobile menu toggle button should be accessible
    const menuBtn = page.locator('button[aria-label="Open sidebar menu"], button:has(svg.lucide-menu)').first();
    await expect(menuBtn).toBeVisible();

    // 2. Check 1280px (desktop viewport)
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/admin', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(400);

    // Desktop sidebar should be visible
    const sidebar = page.locator('aside, nav').first();
    await expect(sidebar).toBeVisible();
  });

  test('axe finds no critical accessibility violations on admin pages', async ({ page }) => {
    await loginAdmin(page);

    const routesToAudit = [
      '/admin',
      '/admin/subjects',
      '/admin/resources',
      '/admin/settings',
    ];

    for (const route of routesToAudit) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(600);

      const accessibilityScanResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa'])
        .analyze();

      const criticalViolations = accessibilityScanResults.violations.filter(
        (v) => v.impact === 'critical'
      );

      if (criticalViolations.length > 0) {
        console.warn(
          `[A11y Critical] Route: ${route}\n` +
            JSON.stringify(
              criticalViolations.map((v) => ({ id: v.id, description: v.description })),
              null,
              2
            )
        );
      }

      expect(
        criticalViolations,
        `Axe found critical a11y violations on ${route}: ${criticalViolations.map((v) => v.id).join(', ')}`
      ).toEqual([]);
    }
  });
});
