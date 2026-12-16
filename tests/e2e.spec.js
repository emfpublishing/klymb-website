const { test, expect } = require('@playwright/test');

test.describe('Contact form journey', () => {

  test('home page CTA navigates to contact, fills form with valid data, sees success message', async ({ page }) => {
    // Intercept Formspree at network level before any navigation
    await page.route('**/formspree.io/**', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true }),
      });
    });

    await page.goto('/');
    await page.locator('.hero-actions a.btn-primary').click();
    await page.waitForURL(/contact/);
    await page.waitForLoadState('load');

    await page.locator('#cp-first').fill('Jane');
    await page.locator('#cp-last').fill('Smith');
    await page.locator('#cp-brand').fill('Test Brand Ltd');
    await page.locator('#cp-email').fill('jane@testbrand.com');

    // requestSubmit() is the browser-native equivalent of clicking the submit button:
    // it runs constraint validation, fires the submit event, and triggers the handler.
    // Using it here avoids GSAP / overlay interactions with mouse-pointer simulation.
    await page.evaluate(() => {
      document.getElementById('contactPageForm').requestSubmit(
        document.getElementById('cpSubmit')
      );
    });

    await expect(page.locator('#cpFormSuccess')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('#contactPageForm')).not.toBeVisible();
  });

  test('submitting empty form shows descriptive inline error messages', async ({ page }) => {
    await page.goto('/contact.html');
    await page.waitForLoadState('load');

    await page.locator('#cpSubmit').click();

    await expect(page.locator('#err-first')).toBeVisible();
    await expect(page.locator('#err-first')).toContainText('first name');

    await expect(page.locator('#err-last')).toBeVisible();
    await expect(page.locator('#err-last')).toContainText('last name');

    await expect(page.locator('#err-brand')).toBeVisible();
    await expect(page.locator('#err-brand')).toContainText('brand');

    await expect(page.locator('#err-email')).toBeVisible();
    await expect(page.locator('#err-email')).toContainText('email');

    await expect(page.locator('#contactPageForm')).toBeVisible();
  });

});
