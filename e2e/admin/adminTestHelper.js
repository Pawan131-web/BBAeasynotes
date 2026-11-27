// frontend/e2e/admin/adminTestHelper.js
import crypto from 'node:crypto';
import { expect } from '@playwright/test';

export const ADMIN_EMAIL = process.env.TEST_ADMIN_EMAIL || 'admin@test.com';
export const ADMIN_PASSWORD = process.env.TEST_ADMIN_PASSWORD || 'TestAdminPassword123!';
export const BACKEND_URL = 'http://localhost:4100';
export const FRONTEND_URL = 'http://localhost:3100';

export const JWT_SECRET =
  process.env.JWT_SECRET ||
  '5d1b227269737f7690dfdac41cfa01eedc82064f527c9c8b685fd906071a280ff5be8db60719ffe46a459362e03f9e1f';

export const NORMAL_BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36';

export const ADMIN_SIDEBAR_URLS = [
  '/admin',
  '/admin/analytics',
  '/admin/subjects',
  '/admin/resources',
  '/admin/notices',
  '/admin/covers',
  '/admin/universities',
  '/admin/site/homepage',
  '/admin/site/content',
  '/admin/site/navigation',
  '/admin/site/pages',
  '/admin/site/banner',
  '/admin/site/footer',
  '/admin/messages',
  '/admin/review',
  '/admin/activity',
  '/admin/health/content',
  '/admin/health/system',
  '/admin/settings',
  '/admin/account',
];

function base64Url(str) {
  return Buffer.from(str)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

/**
 * Generate a deterministically signed HS256 JWT for the test admin user
 */
export function createTestAdminToken(userId = 1, tokenVersion = 1) {
  const header = base64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = base64Url(
    JSON.stringify({
      id: userId,
      role: 'admin',
      tokenVersion,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 8 * 3600,
    })
  );
  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${payload}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  return `${header}.${payload}.${signature}`;
}

/**
 * Perform authenticated navigation to /admin in browser context
 */
export async function loginAdmin(page) {
  const token = createTestAdminToken(1, 1);
  await page.context().addCookies([
    {
      name: 'token',
      value: token,
      domain: 'localhost',
      path: '/',
      httpOnly: true,
      sameSite: 'Lax',
    },
  ]);
  await page.goto('/admin', { waitUntil: 'domcontentloaded' });
  await page.waitForURL(/\/admin(?!\/login)/);
  await expect(page.locator('h1').first()).toBeVisible();
}

/**
 * Retrieve session cookie header string for backend API requests
 */
export async function getAdminAuthCookie() {
  const token = createTestAdminToken(1, 1);
  return `token=${token}`;
}
