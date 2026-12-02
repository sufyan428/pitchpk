import { test, expect } from '@playwright/test';

test.describe('PitchPK Full-Site & Every-Tab Automated E2E Verification', () => {
  test('verifies all marketing pages, username signup role fields, Founder Demo tabs, and Investor Demo tabs', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    // ---------------------------------------------------------------------
    // 1. MARKETING PAGES & THEME TOGGLE
    // ---------------------------------------------------------------------
    await page.goto('/');
    await expect(page).toHaveTitle(/PitchPK/i);
    await expect(
      page.getByRole('heading', { name: /Structured pitches and private deal rooms/i }),
    ).toBeVisible();

    await page.goto('/what-is-pitchpk');
    await expect(page.locator('h1')).toBeVisible();

    await page.goto('/about');
    await expect(page.locator('h1')).toBeVisible();

    await page.goto('/faq');
    await expect(page.locator('h1')).toBeVisible();
    await page.getByRole('button', { name: /Does it cost anything/i }).click();

    await page.goto('/contact');
    await expect(page.locator('h1')).toBeVisible();

    await page.goto('/privacy');
    await expect(page.locator('h1')).toBeVisible();

    await page.goto('/terms');
    await expect(page.locator('h1')).toBeVisible();

    // ---------------------------------------------------------------------
    // 2. SIGNUP FORM: Username + Password + 2 Role-Specific Fields
    // ---------------------------------------------------------------------
    await page.goto('/signup');
    await expect(page.getByLabel(/Username/i)).toBeVisible();
    await expect(page.getByLabel(/Startup name/i)).toBeVisible();
    await expect(page.getByLabel(/Primary sector/i)).toBeVisible();

    // Switch to Investor role -> verify 2 investor fields replace pitcher fields
    await page.getByRole('radio', { name: 'Investor' }).click();
    await expect(page.getByLabel(/Firm or angel name/i)).toBeVisible();
    await expect(page.getByLabel(/Focus sector/i)).toBeVisible();

    // Switch back to Founder
    await page.getByRole('radio', { name: /Founder/i }).click();
    await expect(page.getByLabel(/Startup name/i)).toBeVisible();

    // ---------------------------------------------------------------------
    // 3. FOUNDER DEMO: Every Workspace Tab + Live Community Post & Cleanup
    // ---------------------------------------------------------------------
    await page.goto('/login');
    await page.getByRole('button', { name: 'Founder Demo' }).click();
    await page.waitForURL(/\/dashboard$/, { timeout: 20_000 });
    await expect(page.getByRole('heading', { name: /Welcome back/i })).toBeVisible();

    // Tab: My Pitches + New Pitch page
    await page.getByRole('link', { name: 'My Pitches', exact: true }).click();
    await page.waitForURL(/\/dashboard\/my-pitches$/);
    await expect(page.getByRole('heading', { name: 'My pitches' })).toBeVisible();
    await page.getByRole('link', { name: /New pitch/i }).first().click();
    await page.waitForURL(/\/dashboard\/my-pitches\/new$/);
    await expect(page.locator('h1')).toBeVisible();

    // Tab: Explore (Browse) + Sector Filter + Detail
    await page.getByRole('link', { name: 'Explore', exact: true }).click();
    await page.waitForURL(/\/dashboard\/browse/);
    await expect(page.getByRole('heading', { name: 'Browse pitches' })).toBeVisible();
    await page.getByRole('button', { name: 'Fintech' }).click();
    await page.waitForTimeout(300);
    await page.getByRole('button', { name: 'All' }).click();
    await page.waitForTimeout(300);

    const firstPitchLink = page.locator('main a[href^="/dashboard/browse/"]').first();
    if ((await firstPitchLink.count()) > 0) {
      await firstPitchLink.click();
      await page.waitForURL(/\/dashboard\/browse\/.+/);
      await expect(page.locator('h1').first()).toBeVisible();
    }

    // Tab: Deal Rooms + Filter Tabs
    await page.getByRole('link', { name: 'Deal Rooms', exact: true }).click();
    await page.waitForURL(/\/dashboard\/rooms/);
    await expect(page.getByRole('heading', { name: 'Deal rooms', exact: true })).toBeVisible();
    await page.getByRole('tab', { name: /active/i }).click();
    await page.getByRole('tab', { name: /closed/i }).click();
    await page.getByRole('tab', { name: /all/i }).click();

    // Tab: Community (Post live update, like it, then delete to keep DB clean)
    await page.getByRole('link', { name: 'Community', exact: true }).click();
    await page.waitForURL(/\/dashboard\/community/);
    await expect(page.getByRole('heading', { name: 'Community' })).toBeVisible();

    const uniquePost = `PitchPK automated tab check ${Date.now()}`;
    await page.locator('#community-composer').fill(uniquePost);
    await page.getByRole('button', { name: 'Post', exact: true }).click();
    await expect(page.getByText(uniquePost)).toBeVisible({ timeout: 10_000 });

    // Clean up our synthetic test post via the Delete UI button + confirm modal
    const postCard = page.locator('div', { hasText: uniquePost }).filter({
      has: page.getByRole('button', { name: /Delete/i }),
    }).last();
    await postCard.getByRole('button', { name: /Delete/i }).click();
    await page.getByRole('button', { name: 'Delete', exact: true }).last().click();
    await expect(page.getByText(uniquePost)).toHaveCount(0, { timeout: 8_000 });

    // Tab: Investors
    await page.getByRole('link', { name: 'Investors', exact: true }).click();
    await page.waitForURL(/\/dashboard\/investors/);
    await expect(page.getByRole('heading', { name: 'Investor network' })).toBeVisible();

    // Tab: Settings
    await page.getByRole('link', { name: 'Settings', exact: true }).click();
    await page.waitForURL(/\/dashboard\/settings/);
    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();

    // Sign out cleanly and wait until landing or login finishes loading
    await page.getByRole('button', { name: 'Sign out' }).click();
    await page.waitForURL((url) => url.pathname === '/' || url.pathname === '/login', {
      timeout: 15_000,
    });
    await page.waitForLoadState('networkidle');

    // ---------------------------------------------------------------------
    // 4. INVESTOR DEMO: Verify Direct Verified Access & All Investor Tabs
    // ---------------------------------------------------------------------
    await page.goto('/login');
    await page.getByRole('button', { name: 'Investor Demo' }).click();
    await page.waitForURL(/\/dashboard$/, { timeout: 20_000 });
    await expect(page.getByRole('heading', { name: /Welcome back/i })).toBeVisible();

    await page.getByRole('link', { name: 'Browse Deals', exact: true }).click();
    await page.waitForURL(/\/dashboard\/browse/);
    await expect(page.getByRole('heading', { name: 'Browse pitches' })).toBeVisible();

    await page.getByRole('link', { name: 'Deal Rooms', exact: true }).click();
    await page.waitForURL(/\/dashboard\/rooms/);
    await expect(page.getByRole('heading', { name: 'Deal rooms', exact: true })).toBeVisible();

    await page.getByRole('link', { name: 'Investors', exact: true }).click();
    await page.waitForURL(/\/dashboard\/investors/);
    await expect(page.getByRole('heading', { name: 'Investor network' })).toBeVisible();

    await page.getByRole('link', { name: 'Settings', exact: true }).click();
    await page.waitForURL(/\/dashboard\/settings/);
    await expect(page.getByText('Investment profile')).toBeVisible();

    await page.getByRole('button', { name: 'Sign out' }).click();
    await page.waitForURL((url) => url.pathname === '/' || url.pathname === '/login', {
      timeout: 15_000,
    });

    expect(pageErrors, `Uncaught page errors: ${pageErrors.join(' | ')}`).toEqual([]);
  });
});
