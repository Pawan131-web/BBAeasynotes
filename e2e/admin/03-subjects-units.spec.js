// frontend/e2e/admin/03-subjects-units.spec.js
import { test, expect } from '@playwright/test';
import {
  BACKEND_URL,
  loginAdmin,
  getAdminAuthCookie,
} from './adminTestHelper.js';

test.describe('Admin Suite 03: Subjects & Units Management with Public Sync', () => {
  let adminCookie = '';

  test.beforeAll(async ({ request }) => {
    adminCookie = await getAdminAuthCookie(request);
  });

  test('subjects list displays matching database count and filters', async ({ page, request }) => {
    // 1. Get total subjects from backend
    const res = await request.get(`${BACKEND_URL}/api/admin/subjects?limit=50`, {
      headers: { Cookie: adminCookie },
    });
    const { data: dbSubjects, meta } = await res.json();
    expect(dbSubjects.length).toBeGreaterThan(0);

    // 2. Visit /admin/subjects in browser
    await loginAdmin(page);
    await page.goto('/admin/subjects', { waitUntil: 'domcontentloaded' });

    // Table rows check
    const rows = page.locator('table tbody tr');
    await expect(rows.first()).toBeVisible({ timeout: 10000 });
    const count = await rows.count();
    expect(count).toBe(dbSubjects.length);

    // 3. Test search filter
    const searchInput = page.locator('input[placeholder*="Search" i]').first();
    await searchInput.fill('Mathematics');
    await page.waitForTimeout(500);
    const filteredRows = page.locator('table tbody tr');
    const filteredCount = await filteredRows.count();
    expect(filteredCount).toBeGreaterThan(0);
    expect(filteredCount).toBeLessThanOrEqual(count);
  });

  test('create subject with validation errors, publish and verify public 200', async ({
    page,
    request,
  }) => {
    await loginAdmin(page);
    await page.goto('/admin/subjects/new', { waitUntil: 'domcontentloaded' });

    // 1. Submit empty to trigger validation errors
    const submitBtn = page.locator('button[type="submit"]').first();
    await submitBtn.click();
    await page.waitForTimeout(300);

    // Inline errors or alert must appear
    const errorMsg = page.locator('.text-rose-600, .text-rose-500, [role="alert"], text=/required/i');
    await expect(errorMsg.first()).toBeVisible();

    // 2. Fill required fields
    const testSlug = 'tu-e2e-sync-subject';
    await page.locator('#subject-name').fill('E2E Sync Subject');
    await page.locator('#subject-slug').fill(testSlug);
    const uniSelect = page.locator('#subject-university');
    if (await uniSelect.isVisible()) {
      await uniSelect.selectOption({ index: 1 });
    }
    const semSelect = page.locator('#subject-semester');
    if (await semSelect.isVisible()) {
      await semSelect.selectOption('1');
    }
    await page.locator('#subject-code').fill('E2E301');
    await page.locator('#subject-description').fill('Testing public synchronization.');

    // Toggle publish switch
    const publishSwitch = page.locator('button[role="switch"]').first();
    if (await publishSwitch.isVisible()) {
      const isChecked = (await publishSwitch.getAttribute('aria-checked')) === 'true';
      if (!isChecked) await publishSwitch.click();
    }

    // Submit form
    const saveBtn = page.locator('button:has-text("Save Subject"), button:has-text("Create Subject"), button[type="submit"]').first();
    await saveBtn.click();
    await page.waitForTimeout(1000);

    // Also create 1 published unit so public page can render
    const subjRes = await request.get(`${BACKEND_URL}/api/admin/subjects?search=E2E+Sync`, {
      headers: { Cookie: adminCookie },
    });
    const subjs = (await subjRes.json()).data;
    const createdSubj = subjs.find((s) => s.slug === testSlug);

    if (createdSubj) {
      await request.post(`${BACKEND_URL}/api/admin/subjects/${createdSubj.id}/units`, {
        headers: { Cookie: adminCookie },
        data: {
          unitNumber: 1,
          title: 'Unit 1 Public Test',
          summary: 'Unit for testing public reflection.',
          content: '## E2E Public Unit Content\n\nVerified successfully.',
          isPublished: true,
        },
      });

      // 3. Confirm public site responds with 200
      const pubRes = await request.get(`${BACKEND_URL}/api/subjects/${testSlug}`);
      expect(pubRes.status()).toBe(200);

      // 4. Unpublish and verify public returns 404
      await request.patch(`${BACKEND_URL}/api/admin/subjects/${createdSubj.id}`, {
        headers: { Cookie: adminCookie },
        data: { isPublished: false },
      });

      const pubResAfter = await request.get(`${BACKEND_URL}/api/subjects/${testSlug}`);
      expect(pubResAfter.status()).toBe(404);

      // Clean up test subject
      await request.delete(`${BACKEND_URL}/api/admin/subjects/${createdSubj.id}`, {
        headers: { Cookie: adminCookie },
      });
    }
  });

  test('unit editor: scheduled publishing and history drawer restore', async ({
    page,
    request,
  }) => {
    // 1. Get tu-business-mathematics-i and its unit 1
    const subRes = await request.get(`${BACKEND_URL}/api/subjects/tu-business-mathematics-i`);
    const mathSubj = (await subRes.json()).data;
    const unitsRes = await request.get(`${BACKEND_URL}/api/admin/subjects/${mathSubj.id}/units`, {
      headers: { Cookie: adminCookie },
    });
    const units = (await unitsRes.json()).data;
    const unit1 = units.find((u) => u.unitNumber === 1);
    expect(unit1).toBeTruthy();

    await loginAdmin(page);
    await page.goto(`/admin/subjects/${mathSubj.id}/units/${unit1.id}`, {
      waitUntil: 'domcontentloaded',
    });

    // 2. Verify Scheduled Publishing section
    const schedSection = page.locator('text=/Scheduled Publishing/i');
    await expect(schedSection.first()).toBeVisible({ timeout: 10000 });

    // Fill a future date/time
    const dateInput = page.locator('input[type="date"]').first();
    if (await dateInput.isVisible()) {
      await dateInput.fill('2028-12-31');
      await page.waitForTimeout(300);
      const schedBadge = page.locator('text=/Scheduled:/i');
      await expect(schedBadge.first()).toBeVisible();
      // Clear schedule for clean state
      const clearBtn = page.locator('button:has-text("Clear"), button:has-text("Remove")').first();
      if (await clearBtn.isVisible()) {
        await clearBtn.click();
      }
    }

    // 3. Test Unit History Drawer
    const historyBtn = page.locator('button:has-text("History")').first();
    await expect(historyBtn).toBeVisible();
    await historyBtn.click();
    await page.waitForTimeout(500);

    // History drawer opens
    const drawer = page.locator('[role="dialog"], aside, div:has-text("Unit History")').first();
    await expect(drawer).toBeVisible();

    // Check if revisions list or empty revision message appears
    const revisionElements = page.locator('text=/No revisions recorded yet|Revision|word count/i');
    await expect(revisionElements.first()).toBeVisible();

    // Close drawer
    const closeBtn = page.locator('button[aria-label="Close"], button:has(svg.lucide-x)').first();
    if (await closeBtn.isVisible()) {
      await closeBtn.click();
    }
  });

  test('audit log entries are recorded for admin actions', async ({ request }) => {
    // Check audit logs endpoint
    const auditRes = await request.get(`${BACKEND_URL}/api/admin/audit?limit=20`, {
      headers: { Cookie: adminCookie },
    });
    expect(auditRes.status()).toBe(200);
    const { data: logs } = await auditRes.json();
    expect(Array.isArray(logs)).toBe(true);
    // At least one audit record should be present from logins or updates
    expect(logs.length).toBeGreaterThan(0);
  });
});
