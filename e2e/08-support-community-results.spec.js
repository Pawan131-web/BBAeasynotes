import { test, expect } from '@playwright/test';

test.describe('08. Support, Community & Results Pages', () => {
  test('@smoke support page renders and interactive elements function', async ({ page }) => {
    await page.goto('/support', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1')).toHaveCount(1);

    // Verify FAQ accordion or tabs work if present
    const faqItem = page.locator('button[aria-expanded], details summary').first();
    if (await faqItem.isVisible()) {
      await faqItem.click();
      await page.waitForTimeout(200);
    }

    // Check contribution / bank details or contact form is visible
    const supportContent = page.getByText(/Support|Donate|Contact|FAQ/i).first();
    await expect(supportContent).toBeVisible();
  });

  test('@smoke community page renders study resources and guides', async ({ page }) => {
    await page.goto('/community', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1')).toHaveCount(1);

    const communityHeading = page.getByText(/Community|Telegram|Discord|Study/i).first();
    await expect(communityHeading).toBeVisible();
  });

  test('@smoke results page renders university portals and ledger links', async ({ page }) => {
    await page.goto('/results', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1')).toHaveCount(1);

    // Verify TU / PU board result links or widgets
    const resultItem = page.getByText(/Tribhuvan|Pokhara|Result|Board/i).first();
    await expect(resultItem).toBeVisible();
  });

  test('prefers-reduced-motion media query displays final UI states', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    // Verify hero and cards render immediately without animation stalls
    const heroTitle = page.locator('h1').first();
    await expect(heroTitle).toBeVisible();

    const heroCard = page.getByText(/Chapter Notes|Past Papers/i).first();
    await expect(heroCard).toBeVisible();
  });
});
