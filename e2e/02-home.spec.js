import { test, expect } from '@playwright/test';

test.describe('02. Home Page Interactions', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
  });

  test('@smoke hero search sends visitor to /notes with right query', async ({ page }) => {
    // Open subject search dropdown
    const searchSubjectBtn = page.getByRole('button', { name: /Search subject/i });
    await expect(searchSubjectBtn).toBeVisible();
    await searchSubjectBtn.click();

    // Type query into search input
    const searchInput = page.getByPlaceholder('Search subject or chapter...');
    await expect(searchInput).toBeVisible();
    await searchInput.fill('Mathematics');

    // Click Explore button
    const exploreBtn = page.getByRole('button', { name: /Explore/i });
    await exploreBtn.click();

    // Verify URL contains search query
    await page.waitForURL(/\/notes(\?.*)?/);
    expect(page.url()).toContain('search=Mathematics');
  });

  test('header navigation links navigate to correct pages', async ({ page }) => {
    const navLinks = [
      { name: 'Library', path: '/notes' },
      { name: 'Resources', path: '/resources' },
      { name: 'Community', path: '/community' },
      { name: 'About Us', path: '/about-us' },
    ];

    for (const link of navLinks) {
      await page.goto('/', { waitUntil: 'domcontentloaded' });
      const navItem = page.locator('nav').getByRole('link', { name: link.name, exact: true });
      if (await navItem.isVisible()) {
        await navItem.click();
        await page.waitForURL(`**${link.path}`);
        expect(page.url()).toContain(link.path);
      }
    }
  });

  test('floating notice board opens, displays published notices, and request form validates/posts', async ({
    page,
  }) => {
    // Locate the floating notice board header trigger
    const noticeBoardTrigger = page.locator('div').filter({ hasText: /^Notice Board/ }).first();
    await expect(noticeBoardTrigger).toBeVisible();

    // Click to open dock
    await noticeBoardTrigger.click();
    await page.waitForTimeout(300);

    // Verify published notices are shown (from seed data)
    // Pinned notice title from seed data: "BBA First Semester Examination Routine Announced"
    const noticeHeading = page.getByText(/BBA First Semester Examination Routine Announced/i).first();
    await expect(noticeHeading).toBeVisible({ timeout: 10000 });

    // Draft notices must NOT be visible to public users
    const draftNotice = page.getByText(/Internal Faculty Development Workshop \(Draft Notice\)/i);
    await expect(draftNotice).toHaveCount(0);

    // Open Request a Post modal
    const requestBtn = page.locator('button[title*="Request a post"], button:has-text("Request")').first();
    if (await requestBtn.isVisible()) {
      await requestBtn.click();
    } else {
      await page.evaluate(() => window.dispatchEvent(new CustomEvent('open-request-post-modal')));
    }

    // Modal dialog should be visible
    const modalDialog = page.locator('div.fixed.inset-0').filter({ hasText: /Request to Post/i });
    await expect(modalDialog).toBeVisible({ timeout: 5000 });

    // Test form validation: submitting empty form should show error messages
    const submitBtn = modalDialog.locator('button[type="submit"]');
    await submitBtn.click();

    // Check validation error appeared
    const errorMsg = modalDialog.getByText(/required|Please enter/i).first();
    await expect(errorMsg).toBeVisible();

    // Fill the valid form
    await modalDialog.locator('input[id*="name"], input[placeholder*="Name"]').first().fill('Student Tester');
    await modalDialog.locator('input[id*="email"], input[placeholder*="Email"]').first().fill('student@test.com');
    await modalDialog.locator('textarea[id*="message"], textarea[placeholder*="message"]').first().fill('This is a test request for past question papers.');

    // Submit form
    await submitBtn.click();

    // Confirm success message is displayed
    const successMsg = modalDialog.getByText(/Notice Submitted for Verification|Thank you/i).first();
    await expect(successMsg).toBeVisible({ timeout: 8000 });
  });
});
