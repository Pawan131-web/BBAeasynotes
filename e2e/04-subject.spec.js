import { test, expect } from '@playwright/test';

test.describe('04. Subject Detail Page (/notes/[slug])', () => {
  test('@smoke subject summary and outline render with published units', async ({ page }) => {
    await page.goto('/notes/tu-business-mathematics-i', { waitUntil: 'domcontentloaded' });

    // Subject title and summary
    const heading = page.locator('h1').first();
    await expect(heading).toBeVisible();
    await expect(heading).toContainText(/Business Mathematics I/i);

    // Units outline
    const unit1 = page.getByText(/Unit 1/i).first();
    await expect(unit1).toBeVisible();

    // Read full notes / Get full notes button
    const getNotesBtn = page.getByRole('link', { name: /Get full notes|Read full notes/i }).first();
    await expect(getNotesBtn).toBeVisible();
    await getNotesBtn.click();

    // Verifies navigation to unit 1 in reader
    await page.waitForURL(/\/notes\/tu-business-mathematics-i\/read\?unit=1/);
    expect(page.url()).toContain('/read?unit=1');
  });

  test('resources section displays syllabus and papers', async ({ page }) => {
    await page.goto('/notes/tu-business-mathematics-i', { waitUntil: 'domcontentloaded' });

    // Look for Resources tab or section
    const resourcesTab = page.locator('button, [role="tab"]').filter({ hasText: /Syllabus|Resources|Past papers/i }).first();
    if (await resourcesTab.isVisible()) {
      await resourcesTab.click();
      await page.waitForTimeout(300);
    }

    // Check syllabus or resource item is rendered
    const resourceContent = page.getByText(/Syllabus|Paper/i).first();
    await expect(resourceContent).toBeVisible();
  });

  test('suggest-a-note form validates and submits successfully', async ({ page }) => {
    await page.goto('/notes/tu-business-mathematics-i', { waitUntil: 'domcontentloaded' });

    // Click "Suggest a note" button
    const suggestBtn = page.locator('button').filter({ hasText: /Suggest a note|Suggest/i }).first();
    await expect(suggestBtn).toBeVisible();
    await suggestBtn.click();

    // Modal dialog should open
    const modalDialog = page.locator('div.fixed.inset-0').filter({ hasText: /Suggest a note/i });
    await expect(modalDialog).toBeVisible({ timeout: 5000 });

    // Validation: submit empty form
    const submitBtn = modalDialog.locator('button[type="submit"]');
    await submitBtn.click();

    // Field errors or message required
    const errorText = modalDialog.getByText(/required|Please enter/i).first();
    await expect(errorText).toBeVisible();

    // Fill valid data
    await modalDialog.locator('input[id*="name"]').fill('Dilip Tester');
    await modalDialog.locator('input[id*="email"]').fill('dilip@test.com');
    await modalDialog.locator('textarea[id*="message"]').fill('Please add more solved numericals for Unit 2.');

    // Submit
    await submitBtn.click();

    // Success confirmation
    const successHeader = modalDialog.getByText(/Suggestion Received|Thank you/i).first();
    await expect(successHeader).toBeVisible({ timeout: 8000 });
  });

  test('draft unit and unpublished subject return 404', async ({ page }) => {
    // 1. Unpublished subject pu-intro-to-business
    const unpubSubjRes = await page.goto('/notes/pu-intro-to-business', {
      waitUntil: 'domcontentloaded',
    });
    expect(unpubSubjRes.status()).toBe(404);

    // 2. Draft unit (Unit 3 of tu-foundation-of-business-management)
    const draftUnitRes = await page.goto(
      '/notes/tu-foundation-of-business-management/read?unit=3',
      { waitUntil: 'domcontentloaded' }
    );
    expect(draftUnitRes.status()).toBe(404);
  });
});
