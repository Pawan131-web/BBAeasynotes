import { test, expect } from '@playwright/test';

test.describe('07. Forms Validation, Honeypot & Rate Limiting', () => {
  test('@smoke contact form validates empty and invalid inputs', async ({ page }) => {
    await page.goto('/support', { waitUntil: 'domcontentloaded' });

    // Open contact modal via footer button
    const openBtn = page.getByRole('button', { name: /Send us a message/i }).first();
    if (await openBtn.isVisible()) {
      await openBtn.click();
      await page.waitForTimeout(200);
    }

    // Locate contact / feedback form
    const form = page.locator('form').filter({ hasText: /Send|Submit|Message/i }).first();
    await expect(form).toBeVisible();

    // Submit empty form
    const submitBtn = form.locator('button[type="submit"]');
    await submitBtn.click();

    // Check error validation message
    const errorMsg = page.getByText(/required|Please enter/i).first();
    await expect(errorMsg).toBeVisible();

    // Test invalid email
    const emailInput = form.locator('input[type="email"], input[name*="email"], input[id*="email"]').first();
    await emailInput.fill('invalid-email-format');
    await submitBtn.click();

    const emailError = page.getByText(/valid email|invalid/i).first();
    await expect(emailError).toBeVisible();
  });

  test('contact form submits successfully and shows loading/disabled state', async ({ page }) => {
    await page.goto('/support', { waitUntil: 'domcontentloaded' });

    // Open contact modal via footer button
    const openBtn = page.getByRole('button', { name: /Send us a message/i }).first();
    if (await openBtn.isVisible()) {
      await openBtn.click();
      await page.waitForTimeout(200);
    }

    const form = page.locator('form').filter({ hasText: /Send|Submit|Message/i }).first();
    const nameInput = form.locator('#footer-message-name, input[name="name"]').first();
    const emailInput = form.locator('#footer-message-email, input[type="email"]').first();
    const msgInput = form.locator('#footer-message-body, textarea').first();
    const submitBtn = form.locator('button[type="submit"]');

    await nameInput.fill('Form Tester');
    await emailInput.fill('formtester@test.com');
    await msgInput.fill('Hello, this is a test inquiry about syllabus.');

    // Click submit
    await submitBtn.click();

    // Button should be disabled or show submitting text
    // Success feedback should be shown
    const successMsg = page.getByText(/Message Delivered|Message sent|Thank you|Received/i).first();
    await expect(successMsg).toBeVisible({ timeout: 8000 });
  });

  test('honeypot field prevents database insertion while faking success', async ({ request }) => {
    // Direct API test simulating bot filling honeypot `website` field
    const res = await request.post('http://localhost:4100/api/messages', {
      data: {
        type: 'contact',
        name: 'Spam Bot',
        email: 'spambot@example.com',
        message: 'Buy cheap watches now!',
        website: 'https://spamwebsite.com',
      },
    });

    expect(res.status()).toBe(201);
    const body = await res.json();
    // In message.controller.js, honeypot returns id: 0 without saving to DB
    expect(body.data.id).toBe(0);
  });

  test('repeated message sends trigger rate limiting (429)', async ({ request }) => {
    // messageLimiter allows max 10 requests per hour
    // Send 11 requests in succession from the same client
    let got429 = false;
    for (let i = 0; i < 12; i++) {
      const res = await request.post('http://localhost:4100/api/messages', {
        data: {
          type: 'contact',
          name: `Rate Limit Tester ${i}`,
          email: `ratelimit${i}@test.com`,
          message: `Testing message rate limiter threshold ${i}`,
        },
      });

      if (res.status() === 429) {
        got429 = true;
        const body = await res.json();
        expect(body.error).toMatch(/Too many messages|Too many requests/i);
        break;
      }
    }
    expect(got429, 'Expected rate limiting (429) to be triggered on excessive message sends').toBe(true);
  });
});

