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
    await page.route('**/formspree.io/**', async (route) => {
      requestBody = route.request().postData() || '';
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
    expect(requestBody).toContain('New enquiry: Affiliates, As soon as possible');
    expect(requestBody).toContain('Needs: Affiliates');
    expect(requestBody).toContain('When: As soon as possible');
    expect(requestBody).toContain('Name: Jane Smith');
    expect(requestBody).toContain('Mobile: +44 7700 900123');
    expect(requestBody).toContain('Email: jane@testbrand.com');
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
