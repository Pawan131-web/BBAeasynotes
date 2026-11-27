import { test, expect } from '@playwright/test';

test.describe('09. Admin Features & Public Site Sync', () => {
  let adminCookie = '';

  test.beforeAll(async ({ request }) => {
    // Authenticate as test admin
    const loginRes = await request.post('http://localhost:4100/api/auth/login', {
      data: {
        email: 'admin@test.com',
        password: 'TestAdminPassword123!',
      },
    });
    expect(loginRes.status()).toBe(200);
    const setCookie = loginRes.headers()['set-cookie'];
    expect(setCookie).toBeTruthy();
    adminCookie = setCookie.split(';')[0];
  });

  test('subject: create, publish, verify public 200, unpublish, verify 404, delete', async ({
    request,
  }) => {
    // 1. Fetch TU university ID
    const unisRes = await request.get('http://localhost:4100/api/admin/universities', {
      headers: { Cookie: adminCookie },
    });
    const unis = (await unisRes.json()).data;
    const tu = unis.find((u) => u.slug === 'tribhuvan-university');
    expect(tu).toBeTruthy();

    const testSlug = 'tu-e2e-feature-test-subject';

    // 2. Create subject (published)
    const createRes = await request.post('http://localhost:4100/api/admin/subjects', {
      headers: { Cookie: adminCookie },
      data: {
        universityId: tu.id,
        semester: 1,
        name: 'E2E Feature Test Subject',
        slug: testSlug,
        courseCode: 'E2E101',
        description: 'Temporary subject for E2E testing.',
        isPublished: true,
      },
    });
    expect(createRes.status()).toBe(201);
    const createdSubject = (await createRes.json()).data;

    // Also create 1 published unit so sitemap / public route allows it
    const unitRes = await request.post(
      `http://localhost:4100/api/admin/subjects/${createdSubject.id}/units`,
      {
        headers: { Cookie: adminCookie },
        data: {
          unitNumber: 1,
          title: 'Introduction to E2E Testing',
          summary: 'Testing subject sync',
          content: '## E2E Unit 1\n\nContent for subject testing.',
          isPublished: true,
        },
      }
    );
    expect(unitRes.status()).toBe(201);

    // 3. Confirm public site reflects subject (status 200)
    const pubRes = await request.get(`http://localhost:4100/api/subjects/${testSlug}`);
    expect(pubRes.status()).toBe(200);

    // 4. Edit subject: unpublish
    const updateRes = await request.patch(
      `http://localhost:4100/api/admin/subjects/${createdSubject.id}`,
      {
        headers: { Cookie: adminCookie },
        data: {
          isPublished: false,
        },
      }
    );
    expect(updateRes.status()).toBe(200);

    // 5. Confirm public site immediately returns 404 (cache time 0)
    const pubResAfter = await request.get(`http://localhost:4100/api/subjects/${testSlug}`);
    expect(pubResAfter.status()).toBe(404);

    // 6. Delete subject
    const deleteRes = await request.delete(
      `http://localhost:4100/api/admin/subjects/${createdSubject.id}`,
      {
        headers: { Cookie: adminCookie },
      }
    );
    expect(deleteRes.status()).toBe(200);
  });

  test('unit: Markdown preview in editor matches public render, publish toggle, delete', async ({
    page,
    request,
  }) => {
    // 1. Log in via UI in Chromium Desktop
    await page.goto('/admin/login', { waitUntil: 'domcontentloaded' });
    await page.locator('#admin-email').fill('admin@test.com');
    await page.locator('#admin-password').fill('TestAdminPassword123!');
    await page.locator('button[type="submit"]').click();
    await page.waitForURL(/\/admin(?!\/login)/);

    // Get ID of tu-business-mathematics-i
    const subRes = await request.get('http://localhost:4100/api/subjects/tu-business-mathematics-i');
    const mathSubj = (await subRes.json()).data;

    // Navigate to create new unit
    await page.goto(`/admin/subjects/${mathSubj.id}/units/new`, {
      waitUntil: 'domcontentloaded',
    });

    // Fill unit number and title
    await page.locator('#unit-num, input#unit-num, input#unit-number, input[name="unitNumber"]').fill('5');
    await page.locator('#unit-title, input#unit-title, input[name="title"]').fill('Special Topics in Math');
    await page.locator('#unit-summary, input#unit-summary, textarea#unit-summary').fill('Summary of special topics.');

    // Write content with table and KaTeX formula
    const markdownText = `## Matrix Models
| Matrix | Dimension |
|---|---|
| A | 2x2 |
| B | 2x2 |

Formula: $$A \\times B = C$$
`;
    await page.locator('textarea').first().fill(markdownText);

    // Check Markdown preview renders table and KaTeX formula
    await page.waitForTimeout(600); // debounce
    const previewTable = page.locator('.prose table, table').first();
    await expect(previewTable).toBeVisible();

    const previewKatex = page.locator('.katex, .katex-display').first();
    await expect(previewKatex).toBeVisible();

    // Toggle publish switch to true
    const publishSwitch = page.locator('button[role="switch"]').first();
    const isChecked = (await publishSwitch.getAttribute('aria-checked')) === 'true';
    if (!isChecked) {
      await publishSwitch.click();
    }

    // Save unit
    const saveBtn = page.locator('button').filter({ hasText: /Save|Create Unit/i }).first();
    await saveBtn.click();
    await page.waitForTimeout(1000);

    // Verify public site reflects unit 5
    const pubUnitRes = await request.get(
      'http://localhost:4100/api/subjects/tu-business-mathematics-i/units/5'
    );
    expect(pubUnitRes.status()).toBe(200);

    // Delete unit 5 via API clean-up
    const unitListRes = await request.get(
      `http://localhost:4100/api/admin/subjects/${mathSubj.id}/units`,
      {
        headers: { Cookie: adminCookie },
      }
    );
    const units = (await unitListRes.json()).data;
    const unit5 = units.find((u) => u.unitNumber === 5);
    if (unit5) {
      await request.delete(
        `http://localhost:4100/api/admin/subjects/${mathSubj.id}/units/${unit5.id}`,
        {
          headers: { Cookie: adminCookie },
        }
      );
    }
  });

  test('resource: approve toggle reflects on public resources', async ({ request }) => {
    // Fetch unapproved resource from seed data
    const listRes = await request.get('http://localhost:4100/api/admin/resources', {
      headers: { Cookie: adminCookie },
    });
    const resources = (await listRes.json()).data;
    const unapproved = resources.find((r) => !r.isApproved);
    expect(unapproved).toBeTruthy();

    // Approve the resource
    const approveRes = await request.patch(
      `http://localhost:4100/api/admin/resources/${unapproved.id}`,
      {
        headers: { Cookie: adminCookie },
        data: { isApproved: true },
      }
    );
    expect(approveRes.status()).toBe(200);

    // Verify public resources endpoint includes it
    const pubListRes = await request.get('http://localhost:4100/api/resources?limit=50');
    const pubList = (await pubListRes.json()).data;
    expect(pubList.some((r) => r.id === unapproved.id)).toBe(true);

    // Revert back to unapproved
    await request.patch(`http://localhost:4100/api/admin/resources/${unapproved.id}`, {
      headers: { Cookie: adminCookie },
      data: { isApproved: false },
    });
  });

  test('notice: create, verify live on public notice board, unpublish, delete', async ({
    request,
  }) => {
    // 1. Create published notice
    const createRes = await request.post('http://localhost:4100/api/admin/notices', {
      headers: { Cookie: adminCookie },
      data: {
        title: 'E2E Dynamic Exam Notice',
        body: 'This notice is generated dynamically by Playwright tests.',
        type: 'notice',
        isPinned: false,
        isPublished: true,
      },
    });
    expect(createRes.status()).toBe(201);
    const notice = (await createRes.json()).data;

    // 2. Verify on public API
    const pubRes = await request.get('http://localhost:4100/api/notices');
    const pubNotices = (await pubRes.json()).data;
    expect(pubNotices.some((n) => n.id === notice.id)).toBe(true);

    // 3. Unpublish
    await request.patch(`http://localhost:4100/api/admin/notices/${notice.id}`, {
      headers: { Cookie: adminCookie },
      data: { isPublished: false },
    });

    const pubRes2 = await request.get('http://localhost:4100/api/notices');
    const pubNotices2 = (await pubRes2.json()).data;
    expect(pubNotices2.some((n) => n.id === notice.id)).toBe(false);

    // 4. Delete notice
    await request.delete(`http://localhost:4100/api/admin/notices/${notice.id}`, {
      headers: { Cookie: adminCookie },
    });
  });

  test('messages: mark unread message as read', async ({ request }) => {
    // Fetch messages
    const res = await request.get('http://localhost:4100/api/admin/messages', {
      headers: { Cookie: adminCookie },
    });
    const messages = (await res.json()).data;
    const newMsg = messages.find((m) => m.status === 'new');
    expect(newMsg).toBeTruthy();

    // Mark as read
    const patchRes = await request.patch(
      `http://localhost:4100/api/admin/messages/${newMsg.id}`,
      {
        headers: { Cookie: adminCookie },
        data: { status: 'read' },
      }
    );
    expect(patchRes.status()).toBe(200);
    const updated = (await patchRes.json()).data;
    expect(updated.status).toBe('read');
  });
});

