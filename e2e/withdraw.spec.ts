import { test, expect } from '@playwright/test';

test.describe('Withdraw page', () => {
  test('full withdraw flow: fill form, submit, see result', async ({ page }) => {
    await page.goto('/withdraw');

    await expect(page.getByRole('heading', { name: 'Вывод средств' })).toBeVisible();

    await page.getByLabel(/Сумма/).fill('150');
    await page.getByLabel(/Адрес назначения/).fill('0x1234567890abcdef');
    await page.getByLabel(/Подтверждаю/).check();

    const submitButton = page.getByRole('button', { name: /Вывести/ });
    await expect(submitButton).toBeEnabled();
    await submitButton.click();

    await expect(page.getByText('Заявка создана успешно')).toBeVisible({
      timeout: 5000,
    });
    await expect(page.getByText('150')).toBeVisible();
    await expect(page.getByText('USDT')).toBeVisible();
    await expect(page.getByText('0x1234567890abcdef')).toBeVisible();
    await expect(
      page.getByText('Ожидает обработки').or(page.getByText('В обработке'))
    ).toBeVisible();
  });

  test('restores last withdrawal after reload within 5 minutes', async ({
    page,
  }) => {
    await page.goto('/withdraw');

    await page.getByLabel(/Сумма/).fill('99');
    await page.getByLabel(/Адрес назначения/).fill('0xreload-test');
    await page.getByLabel(/Подтверждаю/).check();
    await page.getByRole('button', { name: /Вывести/ }).click();

    await expect(page.getByText('Заявка создана успешно')).toBeVisible({
      timeout: 5000,
    });
    await expect(page.getByText('99')).toBeVisible();

    await page.reload();

    await expect(page.getByText('Заявка создана успешно')).toBeVisible({
      timeout: 3000,
    });
    await expect(page.getByText('99')).toBeVisible();
    await expect(page.getByText('0xreload-test')).toBeVisible();
  });
});
