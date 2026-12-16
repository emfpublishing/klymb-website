const { test, expect } = require('@playwright/test');

test.describe('Contact form journey', () => {

  test('home page CTA navigates to contact, fills form with valid data, sees success message', async ({ page }) => {
    // Intercept Formspree so no real data is sent
    await page.route('**/formspree.io/**', route =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true }),
      })
    );

    await page.goto('/');

    // Click the primary hero CTA
    await page.locator('.hero-actions a.btn-primary').click();
    await expect(page).toHaveURL(/contact/);

    // Fill all required fields
    await page.fill('#cp-first', 'Jane');
    await page.fill('#cp-last', 'Smith');
    await page.fill('#cp-brand', 'Test Brand Ltd');
    await page.fill('#cp-email', 'jane@testbrand.com');

    // Submit
    await page.locator('#cpSubmit').click();

    // Success message must be visible; form must be hidden
    await expect(page.locator('#cpFormSuccess')).toBeVisible();
    await expect(page.locator('#contactPageForm')).not.toBeVisible();
  });

  test('submitting empty form shows descriptive inline error messages', async ({ page }) => {
    await page.goto('/contact.html');

    // Click submit without filling anything
    await page.locator('#cpSubmit').click();

    // Every required field error should appear with a helpful message
    const firstErr  = page.locator('#err-first');
    const lastErr   = page.locator('#err-last');
    const brandErr  = page.locator('#err-brand');
    const emailErr  = page.locator('#err-email');

    await expect(firstErr).toBeVisible();
    await expect(firstErr).toContainText('first name');

    await expect(lastErr).toBeVisible();
    await expect(lastErr).toContainText('last name');

    await expect(brandErr).toBeVisible();
    await expect(brandErr).toContainText('brand');

    await expect(emailErr).toBeVisible();
    await expect(emailErr).toContainText('email');

    // Form itself should still be visible (not hidden on failure)
    await expect(page.locator('#contactPageForm')).toBeVisible();
  });

});
