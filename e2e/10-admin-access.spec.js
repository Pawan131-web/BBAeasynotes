import { test, expect } from '@playwright/test';

test.describe('10. Admin Access, Security & Authentication', () => {
  const deepUrls = [
    '/admin',
    '/admin/subjects',
    '/admin/subjects/new',
    '/admin/notices',
    '/admin/messages',
    '/admin/resources',
    '/admin/settings',
    '/admin/account',
    '/admin/analytics',
    '/admin/review',
    '/admin/universities',
  ];

  test('unauthenticated visit to /admin and 10 deep URLs redirects to /admin/login', async ({
    page,
  }) => {
    for (const url of deepUrls) {
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      await page.waitForURL(/\/admin\/login(\?.*)?/);
      expect(page.url()).toContain('/admin/login');
    }
  });

  test('browser API calls without session return 401', async ({ request }) => {
    const protectedEndpoints = [
      '/api/auth/me',
      '/api/admin/subjects',
      '/api/admin/notices',
      '/api/admin/messages',
      '/api/admin/resources',
      '/api/admin/settings',
      '/api/admin/analytics/overview',
    ];

    for (const endpoint of protectedEndpoints) {
      const res = await request.get(`http://localhost:4100${endpoint}`);
      expect(res.status(), `Endpoint ${endpoint} must require authentication`).toBe(401);
    }
  });

  test('confirm no links to /admin on public pages', async ({ page }) => {
    const publicPages = ['/', '/notes', '/resources', '/support', '/about-us'];
    for (const p of publicPages) {
      await page.goto(p, { waitUntil: 'domcontentloaded' });
      const adminLinks = await page.evaluate(() => {
        return Array.from(document.querySelectorAll('a[href]'))
          .map((a) => a.getAttribute('href'))
          .filter((h) => h && h.toLowerCase().includes('/admin'));
      });
      expect(adminLinks, `Page ${p} should not link to /admin`).toEqual([]);
    }
  });

  test('confirm noindex metadata and header on /admin routes', async ({ page, request }) => {
    // 1. Check /admin/login page meta tag
    await page.goto('/admin/login', { waitUntil: 'domcontentloaded' });
    const robotsMeta = page.locator('meta[name="robots"]');
    const content = await robotsMeta.getAttribute('content');
    expect(content?.toLowerCase()).toContain('noindex');

    // 2. Check X-Robots-Tag header on /admin responses
    const res = await request.get('http://localhost:3100/admin/login');
    const xRobotsTag = res.headers()['x-robots-tag'];
    expect(xRobotsTag?.toLowerCase()).toContain('noindex');
  });

  test('login with test credentials reaches dashboard and token is HttpOnly', async ({ page }) => {
    await page.goto('/admin/login', { waitUntil: 'domcontentloaded' });
    await page.locator('#admin-email').fill('admin@test.com');
    await page.locator('#admin-password').fill('TestAdminPassword123!');
    await page.locator('button[type="submit"]').click();

    // Reaches dashboard
    await page.waitForURL(/\/admin(?!\/login)/);
    expect(page.url()).toContain('/admin');

    // HttpOnly cookie verification: token should NOT be in document.cookie
    const clientCookies = await page.evaluate(() => document.cookie);
    expect(clientCookies).not.toContain('token=');
  });

  test('logout clears access and back button does not show cached admin data', async ({
    page,
  }) => {
    // Log in
    await page.goto('/admin/login', { waitUntil: 'domcontentloaded' });
    await page.locator('#admin-email').fill('admin@test.com');
    await page.locator('#admin-password').fill('TestAdminPassword123!');
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/\/admin(?!\/login)/);

    // Click user profile menu to open dropdown, then click Logout
    const profileBtn = page.locator('button[aria-label="User profile menu"]');
    if (await profileBtn.isVisible()) {
      await profileBtn.click();
      await page.waitForTimeout(200);
      const logoutItem = page.locator('[role="menuitem"]:has-text("Logout")').first();
      await logoutItem.click();
    } else {
      const logoutBtn = page.locator('button:has-text("Logout"), button:has(svg.lucide-log-out)').first();
      if (await logoutBtn.isVisible()) {
        await logoutBtn.click();
      }
    }
    await page.waitForURL(/\/admin\/login/);

    // Hit browser back button
    await page.goBack();
    await page.waitForTimeout(300);

    // Verify cannot access protected admin data
    const adminHeading = page.locator('h1').filter({ hasText: /Admin Dashboard/i });
    await expect(adminHeading).toHaveCount(0);

    // Navigating to /admin without session redirects to /admin/login
    await page.goto('/admin');
    await page.waitForURL(/\/admin\/login/);
    expect(page.url()).toContain('/admin/login');
  });

  test('logout-all / password change invalidates active sessions (tokenVersion)', async ({
    request,
  }) => {
    // 1. Log in to get active session
    const loginRes = await request.post('http://localhost:4100/api/auth/login', {
      data: {
        email: 'admin@test.com',
        password: 'TestAdminPassword123!',
      },
    });
    expect(loginRes.status()).toBe(200);
    const setCookie = loginRes.headers()['set-cookie'] || '';
    const cookie = setCookie.split(';')[0];

    // 2. Trigger logout-all
    const logoutAllRes = await request.post('http://localhost:4100/api/admin/account/logout-all', {
      headers: { Cookie: cookie },
    });
    expect(logoutAllRes.status()).toBe(200);

    // 3. Old cookie should now be rejected (401) due to incremented tokenVersion
    const meRes = await request.get('http://localhost:4100/api/auth/me', {
      headers: { Cookie: cookie },
    });
    expect(meRes.status()).toBe(401);
  });

  test('generic error on wrong password and 429 lockout on 5th failed attempt', async ({
    page,
    request,
  }) => {
    // Test generic error message on wrong password in UI
    await page.goto('/admin/login', { waitUntil: 'domcontentloaded' });
    await page.locator('#admin-email').fill('admin@test.com');
    await page.locator('#admin-password').fill('WrongPassword999!');
    await page.locator('button[type="submit"]').click();

    // Check generic error
    const alert = page.locator('div[role="alert"]').filter({ hasText: /Invalid email or password/i }).first();
    await expect(alert).toBeVisible();

    // Send repeated failed logins via API to verify 429 lockout threshold
    let got429 = false;
    for (let i = 0; i < 6; i++) {
      const res = await request.post('http://localhost:4100/api/auth/login', {
        data: {
          email: 'admin@test.com',
          password: `IncorrectPass${i}!`,
        },
      });

      if (res.status() === 429) {
        got429 = true;
        const body = await res.json();
        expect(body.error).toContain('Too many failed login attempts');
        break;
      }
    }
    expect(got429, 'Expected 429 rate limit after 5 failed login attempts').toBe(true);
  });
});

