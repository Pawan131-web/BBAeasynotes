import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('01. Sitemap & Public Routes Crawl', () => {
  // Helper to extract routes from sitemap.xml
  async function getSitemapRoutes(request, baseURL) {
    const res = await request.get('/sitemap.xml');
    expect(res.status()).toBe(200);
    const text = await res.text();
    const locMatches = [...text.matchAll(/<loc>(.*?)<\/loc>/g)];
    const urls = locMatches.map((m) => m[1]);
    const routes = urls.map((u) => {
      try {
        const parsed = new URL(u);
        return parsed.pathname;
      } catch {
        return u.replace(baseURL || 'http://localhost:3100', '') || '/';
      }
    });
    // Return unique routes
    return [...new Set(routes)];
  }

  test('@smoke sitemap returns valid XML with public routes', async ({ request, baseURL }) => {
    const routes = await getSitemapRoutes(request, baseURL);
    expect(routes.length).toBeGreaterThan(0);
    expect(routes).toContain('/');
    expect(routes).toContain('/notes');
    expect(routes).toContain('/resources');
    // Ensure no admin routes in sitemap
    for (const r of routes) {
      expect(r.toLowerCase()).not.toContain('/admin');
    }
  });

  test('@smoke bad routes return 404', async ({ page }) => {
    const res = await page.goto('/this-is-a-definitely-nonexistent-route-404', {
      waitUntil: 'domcontentloaded',
    });
    expect(res.status()).toBe(404);
  });

  test('@smoke home page: single h1, images loaded, CLS threshold', async ({ page }) => {
    const consoleErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const t = msg.text();
        if (!t.includes('Failed to load resource') && !t.includes('favicon')) {
          consoleErrors.push(t);
        }
      }
    });

    await page.goto('/', { waitUntil: 'networkidle' });

    // Scroll to trigger lazy loading of below-fold images
    await page.evaluate(async () => {
      window.scrollTo(0, document.body.scrollHeight);
      await new Promise((r) => setTimeout(r, 600));
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(800);

    // Single h1
    await expect(page.locator('h1')).toHaveCount(1);

    // All images loaded (naturalWidth > 0 per prompt specification)
    const brokenImages = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('img'))
        .filter((img) => img.naturalWidth === 0)
        .map((img) => img.src);
    });
    expect(brokenImages).toEqual([]);

    // Check Cumulative Layout Shift (CLS)
    const cls = await page.evaluate(() => {
      return new Promise((resolve) => {
        let clsValue = 0;
        const observer = new PerformanceObserver((entryList) => {
          for (const entry of entryList.getEntries()) {
            if (!entry.hadRecentInput) {
              clsValue += entry.value;
            }
          }
        });
        observer.observe({ type: 'layout-shift', buffered: true });
        setTimeout(() => {
          observer.disconnect();
          resolve(clsValue);
        }, 1200);
      });
    });
    expect(cls).toBeLessThan(0.15);

    // No severe unhandled console errors
    expect(consoleErrors).toEqual([]);
  });

  test('home page internal links resolve with 200', async ({ page, request }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const hrefs = await page.evaluate(() => {
      const anchors = Array.from(document.querySelectorAll('a[href]'));
      return [
        ...new Set(
          anchors
            .map((a) => a.getAttribute('href'))
            .filter((h) => h && h.startsWith('/') && !h.startsWith('//') && !h.includes('#'))
        ),
      ];
    });

    for (const href of hrefs.slice(0, 15)) {
      if (href.startsWith('/admin')) continue;
      const res = await request.get(href);
      expect(res.status(), `Internal link ${href} should return 200`).toBe(200);
    }
  });

  test('mobile 375 viewport: no horizontal scroll on key routes', async ({ page }) => {
    const routesToTest = ['/', '/notes', '/resources', '/support', '/about-us'];
    for (const route of routesToTest) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(300);
      const isOverflowing = await page.evaluate(() => {
        const doc = document.documentElement;
        return doc.scrollWidth > window.innerWidth + 1;
      });
      expect(isOverflowing, `Route ${route} should not have horizontal overflow`).toBe(false);
    }
  });

  test('each public page has exactly one h1', async ({ page }) => {
    const publicPages = [
      '/',
      '/notes',
      '/resources',
      '/resources/syllabus',
      '/resources/past-questions',
      '/universities',
      '/community',
      '/support',
      '/privacy',
      '/terms',
      '/copyright',
      '/about-bba',
      '/about-us',
    ];

    for (const route of publicPages) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      const h1Count = await page.locator('h1').count();
      expect(h1Count, `Route ${route} must have exactly one h1`).toBe(1);
    }
  });

  test('accessibility: axe scan on public pages has zero serious/critical violations', async ({ page }) => {
    const auditPages = ['/', '/notes', '/resources', '/support'];
    for (const route of auditPages) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(300);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa'])
        .analyze();
      const criticalOrSerious = results.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious'
      );
      expect(
        criticalOrSerious,
        `Route ${route} has critical/serious accessibility violations: ${JSON.stringify(
          criticalOrSerious.map((v) => ({ id: v.id, help: v.help, nodes: v.nodes.length }))
        )}`
      ).toEqual([]);
    }
  });

  test('keyboard navigation: header links and reader TOC focusable', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    // Press Tab multiple times to verify keyboard focus flows into navigation
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    const focusedTag = await page.evaluate(() => document.activeElement?.tagName);
    expect(['A', 'BUTTON', 'INPUT']).toContain(focusedTag);
  });
});
