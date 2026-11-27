import { test, expect } from '@playwright/test';

test.describe('03. Library (/notes) Filtering & Search', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/notes', { waitUntil: 'domcontentloaded' });
  });

  test('@smoke library loads and displays the five original TU books', async ({ page }) => {
    // Wait for subjects to load (skeleton disappears)
    await page.waitForSelector('[data-testid="notes-card"], a[href^="/notes/tu-"]', {
      timeout: 10000,
    });

    const originalSlugs = [
      'tu-business-mathematics-i',
      'tu-foundation-of-business-management',
      'tu-micro-economics-for-business',
      'tu-english-i',
      'tu-it-and-applications',
    ];

    for (const slug of originalSlugs) {
      const bookLink = page.locator(`a[href="/notes/${slug}"]`).first();
      await expect(bookLink, `Expected book ${slug} to be present in library`).toBeVisible();
    }
  });

  test('debounced search filters subjects and updates URL', async ({ page }) => {
    const searchInput = page.locator('input[placeholder*="Search subjects"], input[type="search"], input[aria-label*="Search"]').first();
    await expect(searchInput).toBeVisible();

    // Type "Mathematics"
    await searchInput.fill('Mathematics');
    // Allow 300ms debounce to fire
    await page.waitForTimeout(600);

    // Verify URL updated with search query
    expect(page.url()).toContain('search=Mathematics');

    // Business Mathematics should be visible
    const mathBook = page.locator('a[href="/notes/tu-business-mathematics-i"]').first();
    await expect(mathBook).toBeVisible();

    // Non-math books should be filtered out
    const econBook = page.locator('a[href="/notes/tu-micro-economics-for-business"]');
    await expect(econBook).toHaveCount(0);
  });

  test('filter by university and semester persists on reload', async ({ page }) => {
    // Navigate with query params
    await page.goto('/notes?university=tribhuvan-university&semester=1', {
      waitUntil: 'domcontentloaded',
    });

    // Check h1 contains Tribhuvan University Semester 1 Notes
    const h1 = page.locator('h1');
    await expect(h1).toHaveText(/Tribhuvan University Semester 1 Notes/i);

    // Reload page
    await page.reload({ waitUntil: 'domcontentloaded' });

    // Ensure URL state survives reload
    expect(page.url()).toContain('university=tribhuvan-university');
    expect(page.url()).toContain('semester=1');
    const h1Locator = page.locator('h1');
    await expect(h1Locator).toHaveCount(1);
    await expect(h1Locator).toHaveText(/Tribhuvan University Semester 1 Notes/i);
  });

  test('coming soon badges appear for subjects with 0 published units', async ({ page }) => {
    // In seed fixtures, tu-english-i is published with 0 units
    const englishCard = page.locator('div, article, a').filter({ hasText: /English I/i }).first();
    await expect(englishCard).toBeVisible();

    // Check for "Coming soon" or "Soon" or similar badge
    const badge = page.getByText(/Soon|Coming soon|In Progress/i).first();
    await expect(badge).toBeVisible();
  });

  test('other-university banner shows when university has no subjects', async ({ page }) => {
    // Pokhara University has unpublished pu-intro-to-business, so for public users PU has 0 published subjects
    await page.goto('/notes?university=pokhara-university', {
      waitUntil: 'domcontentloaded',
    });

    // Empty state should be displayed with TU recommendation
    const emptyHeading = page.getByText(/Subjects for Pokhara University are not available yet|No subjects found/i).first();
    await expect(emptyHeading).toBeVisible({ timeout: 8000 });

    const viewTuBtn = page.getByRole('button', { name: /View Tribhuvan University/i });
    if (await viewTuBtn.isVisible()) {
      await viewTuBtn.click();
      await page.waitForURL(/university=tribhuvan-university/);
      expect(page.url()).toContain('tribhuvan-university');
    }
  });
});
