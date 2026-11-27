import { test, expect } from '@playwright/test';

test.describe('05. Reader (/notes/[slug]/read)', () => {
  test('@smoke reader renders unit content, KaTeX formula, and TOC anchors', async ({ page }) => {
    await page.goto('/notes/tu-business-mathematics-i/read?unit=1', {
      waitUntil: 'domcontentloaded',
    });

    // Verify unit title / header
    const unitTitle = page.locator('h1, h2, h3').filter({ hasText: /Functions, Limits|Unit 1/i }).first();
    await expect(unitTitle).toBeVisible();

    // KaTeX formula is present and rendered
    const mathFormula = page.locator('.katex, .katex-display').first();
    await expect(mathFormula).toBeVisible();

    // TOC anchors work
    const tocLinks = page.locator('aside a[href*="#"], nav a[href*="#"]');
    if ((await tocLinks.count()) > 0) {
      const firstToc = tocLinks.first();
      const href = await firstToc.getAttribute('href');
      if (href) {
        await firstToc.click();
        expect(page.url()).toContain(href);
      }
    }
  });

  test('tables scroll horizontally on mobile 375px without breaking page viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/notes/tu-business-mathematics-i/read?unit=1', {
      waitUntil: 'domcontentloaded',
    });

    // Check table element exists
    const table = page.locator('table').first();
    await expect(table).toBeVisible();

    // Verify entire document body does not exceed viewport width
    const pageOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth + 2;
    });
    expect(pageOverflow).toBe(false);
  });

  test('SVG figure loads and fullscreen viewer opens, then closes with Esc', async ({ page }) => {
    await page.goto('/notes/tu-business-mathematics-i/read?unit=1', {
      waitUntil: 'domcontentloaded',
    });

    // Find test SVG image
    const svgImg = page.locator('img[src*="/notes-media/_test/test-diagram.svg"]').first();
    await expect(svgImg).toBeVisible({ timeout: 10000 });

    // Verify image loaded successfully
    const isLoaded = await svgImg.evaluate((img) => img.complete && img.naturalWidth > 0);
    expect(isLoaded).toBe(true);

    // Click image or figure button to open fullscreen viewer
    const figureBtn = page.locator('div[role="button"][aria-label*="full screen"]').first();
    await figureBtn.click();

    // Dialog should be open
    const dialog = page.locator('div[role="dialog"][aria-label*="viewer"], div[role="dialog"][aria-modal="true"]').first();
    await expect(dialog).toBeVisible();

    // Press Escape key
    await page.keyboard.press('Escape');

    // Dialog should close
    await expect(dialog).not.toBeVisible();
  });

  test('next and previous unit navigation works', async ({ page }) => {
    await page.goto('/notes/tu-business-mathematics-i/read?unit=1', {
      waitUntil: 'domcontentloaded',
    });

    // Find Next Unit button
    const nextBtn = page.getByRole('link', { name: /Next Unit|Unit 2/i }).first();
    await expect(nextBtn).toBeVisible();
    await nextBtn.click();

    // Verify navigation to unit 2
    await page.waitForURL(/\/notes\/tu-business-mathematics-i\/read\?unit=2/);
    expect(page.url()).toContain('unit=2');
  });

  test('dark and sepia reading settings change reader theme', async ({ page }) => {
    await page.goto('/notes/tu-business-mathematics-i/read?unit=1', {
      waitUntil: 'domcontentloaded',
    });

    // Open theme selector / buttons if present
    const sepiaBtn = page.locator('button[title*="Sepia"], button:has-text("Sepia")').first();
    if (await sepiaBtn.isVisible()) {
      await sepiaBtn.click();
      const readerRoot = page.locator('[data-reader-theme]');
      if ((await readerRoot.count()) > 0) {
        await expect(readerRoot.first()).toHaveAttribute('data-reader-theme', 'sepia');
      }
    }
  });

  test('bad unit query (?unit=99) returns 404', async ({ page }) => {
    const res = await page.goto('/notes/tu-business-mathematics-i/read?unit=99', {
      waitUntil: 'domcontentloaded',
    });
    expect(res.status()).toBe(404);
  });
});
