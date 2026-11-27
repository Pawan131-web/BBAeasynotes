// frontend/e2e/admin/05-notices-messages.spec.js
import { test, expect } from '@playwright/test';
import {
  BACKEND_URL,
  loginAdmin,
  getAdminAuthCookie,
} from './adminTestHelper.js';

test.describe('Admin Suite 05: Notices, Stories & Messages', () => {
  let adminCookie = '';

  test.beforeAll(async ({ request }) => {
    adminCookie = await getAdminAuthCookie(request);
  });

  test('notices list displays items matching database count', async ({ page, request }) => {
    const res = await request.get(`${BACKEND_URL}/api/admin/notices?limit=50`, {
      headers: { Cookie: adminCookie },
    });
    const { data: dbNotices } = await res.json();
    expect(dbNotices.length).toBeGreaterThan(0);

    await loginAdmin(page);
    await page.goto('/admin/notices', { waitUntil: 'domcontentloaded' });

    const rows = page.locator('table tbody tr');
    await expect(rows.first()).toBeVisible({ timeout: 10000 });
    const count = await rows.count();
    expect(count).toBe(dbNotices.length);
  });

  test('create notice, publish, verify public effect, unpublish, and delete', async ({
    page,
    request,
  }) => {
    await loginAdmin(page);
    await page.goto('/admin/notices', { waitUntil: 'domcontentloaded' });

    // Click "New Notice"
    const newBtn = page.locator('button:has-text("New Notice"), button:has-text("Add Notice")').first();
    await newBtn.click();
    await page.waitForTimeout(400);

    // Drawer should open
    const drawer = page.locator('[role="dialog"], aside, div:has-text("New Notice")').first();
    await expect(drawer).toBeVisible();

    // 1. Submit empty to trigger validation
    const saveBtn = page.locator('button:has-text("Create Notice"), button:has-text("Save")').first();
    await saveBtn.click();
    await page.waitForTimeout(300);

    const errorMsg = page.locator('.text-rose-600, .text-rose-500, text=/required/i');
    await expect(errorMsg.first()).toBeVisible();

    // 2. Fill required fields
    const testTitle = 'E2E Automated Examination Notice';
    await page.locator('input[name="title"], #notice-title, input#title').first().fill(testTitle);
    await page.locator('textarea[name="body"], #notice-body, textarea#body').first().fill('Playwright test notice content.');

    // Toggle publish switch to true
    const publishSwitch = page.locator('button[role="switch"]').last();
    if (await publishSwitch.isVisible()) {
      const isChecked = (await publishSwitch.getAttribute('aria-checked')) === 'true';
      if (!isChecked) await publishSwitch.click();
    }

    await saveBtn.click();
    await page.waitForTimeout(1000);

    // 3. Verify on public API
    const pubRes = await request.get(`${BACKEND_URL}/api/notices`);
    const { data: pubNotices } = await pubRes.json();
    const created = pubNotices.find((n) => n.title === testTitle);
    expect(created).toBeTruthy();

    if (created) {
      // 4. Unpublish
      await request.patch(`${BACKEND_URL}/api/admin/notices/${created.id}`, {
        headers: { Cookie: adminCookie },
        data: { isPublished: false },
      });

      const pubResAfter = await request.get(`${BACKEND_URL}/api/notices`);
      const { data: pubNoticesAfter } = await pubResAfter.json();
      expect(pubNoticesAfter.some((n) => n.id === created.id)).toBe(false);

      // 5. Delete notice
      await request.delete(`${BACKEND_URL}/api/admin/notices/${created.id}`, {
        headers: { Cookie: adminCookie },
      });
    }
  });

  test('messages inbox displays list and allows marking status', async ({ page, request }) => {
    const res = await request.get(`${BACKEND_URL}/api/admin/messages?limit=50`, {
      headers: { Cookie: adminCookie },
    });
    const { data: dbMessages } = await res.json();
    expect(dbMessages.length).toBeGreaterThan(0);

    await loginAdmin(page);
    await page.goto('/admin/messages', { waitUntil: 'domcontentloaded' });

    // Verify messages appear
    const messageRows = page.locator('text=/Alice Sharma|Bikash Thapa|Business Statistics|Request/i');
    await expect(messageRows.first()).toBeVisible({ timeout: 10000 });

    // Test marking a message as read or done via API to verify sync
    const newMsg = dbMessages.find((m) => m.status === 'new');
    if (newMsg) {
      const patchRes = await request.patch(`${BACKEND_URL}/api/admin/messages/${newMsg.id}`, {
        headers: { Cookie: adminCookie },
        data: { status: 'read' },
      });
      expect(patchRes.status()).toBe(200);
      const updated = (await patchRes.json()).data;
      expect(updated.status).toBe('read');
    }
  });
});
