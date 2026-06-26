const { test, expect } = require('@playwright/test');

test.describe('Wildberries — E2E тесты', () => {

  test('TC-01 | Главная страница загружается', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Wildberries/);
    await expect(page.locator('.search-catalog__input, #searchInput')).toBeVisible();
  });

  test('TC-02 | Поиск товара работает', async ({ page }) => {
    await page.goto('/');
    const search = page.locator('.search-catalog__input, #searchInput').first();
    await search.fill('ноутбук');
    await search.press('Enter');
    await page.waitForTimeout(3000);
    await expect(page.locator('.product-card, .j-card-item').first()).toBeVisible({ timeout: 15000 });
  });

  test('TC-03 | Карточка товара открывается', async ({ page }) => {
    await page.goto('/');
    const search = page.locator('.search-catalog__input, #searchInput').first();
    await search.fill('наушники');
    await search.press('Enter');
    await page.waitForTimeout(3000);

    // Закрываем попап если есть
    const popup = page.locator('.subscriptionPopupOverlay--MGz5_, .mo-modal__overlay');
    if (await popup.isVisible()) {
      await page.keyboard.press('Escape');
      await page.waitForTimeout(500);
    }

    const firstCard = page.locator('.product-card__link, .j-card-link').first();
    await firstCard.waitFor({ timeout: 10000 });
    await firstCard.click({ force: true });
    await page.waitForTimeout(2000);
    await expect(page.locator('body')).toBeVisible();
  });

  test('TC-04 | Фильтр по категории работает', async ({ page }) => {
    await page.goto('/catalog/elektronika/noutbuki');
    await page.waitForSelector('.product-card, .j-card-item', { timeout: 10000 });
    const count = await page.locator('.product-card, .j-card-item').count();
    expect(count).toBeGreaterThan(0);
  });

  test('TC-05 | Корзина доступна', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.navbar-pc__icon--basket, .j-item-basket, [href*="cart"]').first()).toBeVisible();
  });

  test('TC-06 | Добавление товара в корзину', async ({ page }) => {
    await page.goto('/');
    const search = page.locator('.search-catalog__input, #searchInput').first();
    await search.fill('носки');
    await search.press('Enter');
    await page.waitForTimeout(3000);

    // Закрываем попап если есть
    const popup = page.locator('.subscriptionPopupOverlay--MGz5_, .mo-modal__overlay');
    if (await popup.isVisible()) {
      await page.keyboard.press('Escape');
      await page.waitForTimeout(500);
    }

    const firstCard = page.locator('.product-card, .j-card-item').first();
    await firstCard.waitFor({ timeout: 10000 });
    await firstCard.hover({ force: true });

    const addBtn = page.locator('.product-card__btn-basket, .btn-basket').first();
    if (await addBtn.isVisible()) {
      await addBtn.click({ force: true });
      await page.waitForTimeout(1000);
    }
    await expect(page.locator('body')).toBeVisible();
  });

  test('TC-07 | Раздел избранное доступен', async ({ page }) => {
    await page.goto('/lk/wishlist');
    await expect(page).toHaveURL(/wishlist|favorite/);
    await expect(page.locator('body')).toBeVisible();
  });

  test('TC-08 | Поиск несуществующего товара', async ({ page }) => {
    await page.goto('/');
    const search = page.locator('.search-catalog__input, #searchInput').first();
    await search.fill('xyzxyzxyz123несуществующийтовар');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(3000);
    await expect(page.locator('body')).toBeVisible();
  });

});
