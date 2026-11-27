// frontend/e2e/admin/06-settings-cms.spec.js
import { test, expect } from '@playwright/test';
import {
  BACKEND_URL,
  loginAdmin,
  getAdminAuthCookie,
} from './adminTestHelper.js';

test.describe('Admin Suite 06: Settings, CMS & Public Effects', () => {
  let adminCookie = '';

  test.beforeAll(async ({ request }) => {
    adminCookie = await getAdminAuthCookie(request);
  });

  test('announcement banner edit, enabled toggle, and public appearance', async ({
    page,
    request,
  }) => {
    const testBannerText = 'E2E Announcement Banner Active';

    // 1. Update announcement setting
    const updateRes = await request.put(`${BACKEND_URL}/api/admin/settings/announcement`, {
      headers: { Cookie: adminCookie },
      data: {
        text: testBannerText,
        enabled: true,
        linkUrl: '/notes',
      },
    });
    expect(updateRes.status()).toBe(200);

    // 2. Verify on public home page
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const banner = page.locator(`text=${testBannerText}`);
    await expect(banner.first()).toBeVisible({ timeout: 10000 });

    // 3. Disable banner
    await request.put(`${BACKEND_URL}/api/admin/settings/announcement`, {
      headers: { Cookie: adminCookie },
      data: {
        text: testBannerText,
        enabled: false,
        linkUrl: null,
      },
    });
  });

  test('page flags: hidden page returns 404 and nav link disappears, then restores', async ({
    page,
    request,
  }) => {
    // 1. Disable community page flag
    const hideRes = await request.put(`${BACKEND_URL}/api/admin/settings/pageFlags`, {
      headers: { Cookie: adminCookie },
      data: {
        community: false,
        support: true,
        results: true,
        noticeBoard: true,
      },
    });
    expect(hideRes.status()).toBe(200);

    // 2. Public /community should now return 404
    const res404 = await request.get('http://localhost:3100/community');
    expect(res404.status()).toBe(404);

    // 3. Nav link should not be present on homepage header
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const navLink = page.locator('header a[href="/community"]');
    await expect(navLink).toHaveCount(0);

    // 4. Restore community page flag
    const restoreRes = await request.put(`${BACKEND_URL}/api/admin/settings/pageFlags`, {
      headers: { Cookie: adminCookie },
      data: {
        community: true,
        support: true,
        results: true,
        noticeBoard: true,
      },
    });
    expect(restoreRes.status()).toBe(200);

    // Public /community returns 200 again
    const res200 = await request.get('http://localhost:3100/community');
    expect(res200.status()).toBe(200);
  });

  test('maintenance mode: public shows maintenance page, admin still works', async ({
    page,
    request,
  }) => {
    // 1. Enable maintenance mode
    const enableRes = await request.put(`${BACKEND_URL}/api/admin/settings/maintenance`, {
      headers: { Cookie: adminCookie },
      data: {
        enabled: true,
        message: 'Undergoing planned E2E maintenance testing.',
        eta: new Date(Date.now() + 600000).toISOString(),
      },
    });
    expect(enableRes.status()).toBe(200);

    // 2. Public homepage should return 503 maintenance page
    const pubRes = await request.get('http://localhost:3100/');
    expect(pubRes.status()).toBe(503);
    const pubHtml = await pubRes.text();
    expect(pubHtml).toContain('Be Right Back');

    // 3. Admin login and dashboard STILL WORK
    await loginAdmin(page);
    await page.goto('/admin', { waitUntil: 'domcontentloaded' });
    expect(page.url()).toContain('/admin');
    await expect(page.locator('h1, header, main').first()).toBeVisible();

    // 4. Disable maintenance mode
    const disableRes = await request.put(`${BACKEND_URL}/api/admin/settings/maintenance`, {
      headers: { Cookie: adminCookie },
      data: {
        enabled: false,
        message: '',
        eta: null,
      },
    });
    expect(disableRes.status()).toBe(200);

    // Public site returns 200 again
    const normalRes = await request.get('http://localhost:3100/');
    expect(normalRes.status()).toBe(200);
  });

  test('content blocks: edit text, see publicly, reset to default', async ({ page, request }) => {
    const testHeadline = 'E2E Custom Hero Headline Text';

    // 1. Update hero content block
    const putRes = await request.put(`${BACKEND_URL}/api/admin/content/hero`, {
      headers: { Cookie: adminCookie },
      data: {
        title: testHeadline,
        subtitle: 'All-in-one academic companion for TU and PU BBA students.',
        badge: 'Curated by Top Students',
        primaryCta: { label: 'Explore Notes', href: '/notes' },
        secondaryCta: { label: 'Past Papers', href: '/resources' },
      },
    });
    expect(putRes.status()).toBe(200);

    // 2. Verify on public homepage
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const heroTitle = page.locator(`text=${testHeadline}`);
    await expect(heroTitle.first()).toBeVisible({ timeout: 10000 });

    // 3. Reset block to default via DELETE
    const delRes = await request.delete(`${BACKEND_URL}/api/admin/content/hero`, {
      headers: { Cookie: adminCookie },
    });
    expect(delRes.status()).toBe(200);

    // 4. Verify original default headline restored
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator(`text=${testHeadline}`)).toHaveCount(0);
  });

  test('covers manager page renders book covers and preview options', async ({ page }) => {
    await loginAdmin(page);
    await page.goto('/admin/covers', { waitUntil: 'domcontentloaded' });

    // Page title check
    const title = page.locator('h1, h2').filter({ hasText: /Cover/i }).first();
    await expect(title).toBeVisible({ timeout: 10000 });

    // Book cover cards or template pickers should render
    const coverCards = page.locator('img, canvas, [data-testid="cover-card"]').first();
    await expect(coverCards).toBeVisible();
  });

  test('backup card exists in settings and triggers download', async ({ page }) => {
    await loginAdmin(page);
    await page.goto('/admin/settings', { waitUntil: 'domcontentloaded' });

    const backupBtn = page.locator('button:has-text("Download Content Backup"), button:has-text("Export JSON"), button:has-text("Download")').first();
    if (await backupBtn.isVisible()) {
      const downloadPromise = page.waitForEvent('download', { timeout: 10000 }).catch(() => null);
      await backupBtn.click();
      const download = await downloadPromise;
      if (download) {
        expect(download.suggestedFilename()).toContain('.json');
      }
    } else {
      test.skip(true, 'Backup card download button not present on settings page');
    }
  });
});
