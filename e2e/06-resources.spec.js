import { test, expect } from '@playwright/test';

test.describe('06. Resources & Past Questions', () => {
  test('@smoke resources main page and syllabus page load', async ({ page }) => {
    // 1. Resources Hub
    await page.goto('/resources', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.getByText(/Notes|Syllabus|Question Papers/i).first()).toBeVisible();

    // 2. Syllabus Page
    await page.goto('/resources/syllabus', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1')).toHaveCount(1);
  });

  test('semester past questions page renders portrait papers with viewer controls', async ({ page }) => {
    await page.goto('/resources/past-questions/tu/semester-1', {
      waitUntil: 'domcontentloaded',
    });

    // Check heading
    await expect(page.locator('h1')).toBeVisible();

    // Wait for paper cards / items
    const paperItem = page.locator('button, div').filter({ hasText: /Business Mathematics|May 2024|2023/i }).first();
    await expect(paperItem).toBeVisible();

    // Click to open paper page / zoom viewer
    const pageImage = page.locator('.paper-page-image img').first();
    await expect(pageImage).toBeVisible();

    // Verify context menu is prevented on paper images (ALLOW_PAPER_DOWNLOAD is false)
    const contextMenuPrevented = await pageImage.evaluate((el) => {
      const event = new MouseEvent('contextmenu', {
        bubbles: true,
        cancelable: true,
      });
      return !el.dispatchEvent(event); // returns true if preventDefault() was called
    });
    expect(contextMenuPrevented, 'Right-click context menu should be prevented on paper images').toBe(true);

    // Verify no download button or link exists
    const downloadLink = page.locator('a[download], a:has-text("Download PDF"), button:has-text("Download PDF")');
    await expect(downloadLink).toHaveCount(0);

    // Click on the paper image container to open full-screen zoom viewer
    await page.locator('.paper-page-image').first().click();

    // Check zoom viewer modal is displayed
    const zoomModal = page.locator('div[role="dialog"], div.fixed.inset-0').first();
    await expect(zoomModal).toBeVisible();

    // Test zoom controls: 100%, 150%, 200%
    const zoom150Btn = zoomModal.locator('button:has-text("150%")');
    if (await zoom150Btn.isVisible()) {
      await zoom150Btn.click();
      await page.waitForTimeout(200);
    }

    // Test arrow keys keyboard navigation
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(200);
    await page.keyboard.press('ArrowLeft');
    await page.waitForTimeout(200);

    // Press Escape to close modal
    await page.keyboard.press('Escape');
    await expect(zoomModal).not.toBeVisible();
  });
});

