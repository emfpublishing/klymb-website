const { test, expect } = require('@playwright/test');

async function reachContactStep(page) {
  await page.getByRole('button', { name: 'Affiliates' }).click();
  await page.getByRole('button', { name: 'As soon as possible' }).click();
  await page.locator('#q-note').fill('We sell & <things>.');
  await page.getByRole('button', { name: 'Next' }).click();
}

test.describe('Contact form journey', () => {
  test('home CTA completes the multi-step enquiry flow', async ({ page }) => {
    let requestBody;
    await page.route('**/api/enquiry', async (route) => {
      requestBody = route.request().postDataJSON();
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true }),
      });
    });

    await page.goto('/');
    await page.locator('.hero .actions a[href="/contact.html"]').click();
    await page.waitForURL(/contact/);
    await reachContactStep(page);

    await page.locator('#q-name').fill('Jane Smith');
    await page.locator('#q-mobile').fill('+44 7700 900123');
    await page.locator('#q-email').fill('jane@testbrand.com');
    await page.getByRole('button', { name: 'Send' }).click();

    await expect(page.locator('.q-thanks')).toBeVisible();
    await expect(page.locator('.q-thanks')).toContainText('Thanks Jane');
    expect(requestBody).toEqual({
      service: 'Affiliates',
      timing: 'As soon as possible',
      note: 'We sell & <things>.',
      name: 'Jane Smith',
      mobile: '+44 7700 900123',
      email: 'jane@testbrand.com',
      _gotcha: '',
    });
  });

  test('contact step shows inline errors for missing contact details', async ({ page }) => {
    await page.goto('/contact.html');
    await reachContactStep(page);

    await page.getByRole('button', { name: 'Send' }).click();

    await expect(page.locator('#err-name')).toContainText('Please enter your name');
    await expect(page.locator('#err-mobile')).toContainText('phone number');
    await expect(page.locator('#err-email')).toContainText('valid email');
    await expect(page.locator('[data-step="contact"]')).toBeVisible();
  });
});
