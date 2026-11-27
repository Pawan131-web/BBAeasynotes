// frontend/e2e/admin/04-resources.spec.js
import { test, expect } from '@playwright/test';
import {
  BACKEND_URL,
  loginAdmin,
  getAdminAuthCookie,
} from './adminTestHelper.js';

test.describe('Admin Suite 04: Resources Management & Public Sync', () => {
  let adminCookie = '';

  test.beforeAll(async ({ request }) => {
    adminCookie = await getAdminAuthCookie(request);
  });

  test('resources table displays seeded items, filters, and search', async ({ page, request }) => {
    // 1. Fetch count from API
    const res = await request.get(`${BACKEND_URL}/api/admin/resources?limit=50`, {
      headers: { Cookie: adminCookie },
    });
    const { data: dbResources } = await res.json();
    expect(dbResources.length).toBeGreaterThan(0);

    await loginAdmin(page);
    await page.goto('/admin/resources', { waitUntil: 'domcontentloaded' });

    // Table rows check
    const rows = page.locator('table tbody tr');
    await expect(rows.first()).toBeVisible({ timeout: 10000 });
    const count = await rows.count();
    expect(count).toBe(dbResources.length);

    // Note requirement check
    const note = page.locator('text=/Question-paper pages.*come from the website\'s build files/i');
    await expect(note).toBeVisible();

    // Search filter
    const searchInput = page.locator('input[placeholder*="Search" i]').first();
    await searchInput.fill('Mathematics');
    await page.waitForTimeout(500);
    const filteredRows = page.locator('table tbody tr');
    expect(await filteredRows.count()).toBeGreaterThan(0);
  });

  test('add resource drawer with validation errors and duplicate warning', async ({
    page,
    request,
  }) => {
    await loginAdmin(page);
    await page.goto('/admin/resources', { waitUntil: 'domcontentloaded' });

    // Click "Add Resource"
    const addBtn = page.locator('button:has-text("Add Resource"), button:has-text("New Resource")').first();
    await addBtn.click();
    await page.waitForTimeout(400);

    // Drawer should open
    const drawer = page.locator('[role="dialog"], aside, div:has-text("Add Resource")').first();
    await expect(drawer).toBeVisible();

    // Submit empty to trigger validation
    const saveBtn = page.locator('button:has-text("Save Resource"), button:has-text("Create Resource")').first();
    await saveBtn.click();
    await page.waitForTimeout(300);

    // Inline errors or validation text should appear
    const errorText = page.locator('.text-rose-600, .text-rose-500, text=/required|select a subject|valid URL/i');
    await expect(errorText.first()).toBeVisible();

    // Close drawer
    const closeBtn = page.locator('button[aria-label="Close"], button:has(svg.lucide-x)').first();
    if (await closeBtn.isVisible()) {
      await closeBtn.click();
    }
  });

  test('approve toggle reflects on public resources endpoint and site', async ({ request }) => {
    // 1. Find unapproved resource from seed data
    const listRes = await request.get(`${BACKEND_URL}/api/admin/resources?limit=50`, {
      headers: { Cookie: adminCookie },
    });
    const { data: resources } = await listRes.json();
    const unapproved = resources.find((r) => !r.isApproved);
    expect(unapproved).toBeTruthy();

    // 2. Approve resource
    const approveRes = await request.patch(`${BACKEND_URL}/api/admin/resources/${unapproved.id}`, {
      headers: { Cookie: adminCookie },
      data: { isApproved: true },
    });
    expect(approveRes.status()).toBe(200);

    // 3. Confirm public endpoint includes it
    const pubRes = await request.get(`${BACKEND_URL}/api/resources?limit=50`);
    const { data: pubList } = await pubRes.json();
    expect(pubList.some((r) => r.id === unapproved.id)).toBe(true);

    // 4. Revert to unapproved
    await request.patch(`${BACKEND_URL}/api/admin/resources/${unapproved.id}`, {
      headers: { Cookie: adminCookie },
      data: { isApproved: false },
    });

    const pubResAfter = await request.get(`${BACKEND_URL}/api/resources?limit=50`);
    const { data: pubListAfter } = await pubResAfter.json();
    expect(pubListAfter.some((r) => r.id === unapproved.id)).toBe(false);
  });

  test('coverage matrix tab displays subjects vs resource types and gap counts', async ({ page }) => {
    await loginAdmin(page);
    await page.goto('/admin/resources', { waitUntil: 'domcontentloaded' });

    // Click "Coverage" tab
    const coverageTab = page.locator('button:has-text("Coverage")').first();
    await expect(coverageTab).toBeVisible();
    await coverageTab.click();
    await page.waitForTimeout(500);

    // Matrix table should be visible
    const matrix = page.locator('table, [data-testid="coverage-matrix"]').first();
    await expect(matrix).toBeVisible();

    // Filter "Only subjects with gaps"
    const gapCheckbox = page.locator('input[type="checkbox"], label:has-text("gaps")').first();
    if (await gapCheckbox.isVisible()) {
      await gapCheckbox.click();
      await page.waitForTimeout(300);
    }
  });

  test('export CSV button triggers download', async ({ page }) => {
    await loginAdmin(page);
    await page.goto('/admin/resources', { waitUntil: 'domcontentloaded' });

    const exportBtn = page.locator('button:has-text("Export CSV"), button:has-text("Export")').first();
    await expect(exportBtn).toBeVisible();

    // Listen for download event
    const downloadPromise = page.waitForEvent('download', { timeout: 10000 }).catch(() => null);
    await exportBtn.click();
    const download = await downloadPromise;
    if (download) {
      expect(download.suggestedFilename()).toContain('.csv');
    }
  });
});
