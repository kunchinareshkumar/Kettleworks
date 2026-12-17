const { test: base, expect } = require('@playwright/test');
const env = require('../utils/env');
const quantity = require('../test-data/quantity.json');
const { LoginPage } = require('../pages/LoginPage');
const { HomePage } = require('../pages/HomePage');
const { ProductPage } = require('../pages/ProductPage');
const { CartPage } = require('../pages/CartPage');
const { OrdersPage } = require('../pages/OrdersPage');

const pageObject = (PageClass) => async ({ page }, use) => use(new PageClass(page));

const test = base.extend({
  loginPage: pageObject(LoginPage),
  homePage: pageObject(HomePage),
  productPage: pageObject(ProductPage),
  cartPage: pageObject(CartPage),
  ordersPage: pageObject(OrdersPage),

  /**
   * Opens an in-stock product with an empty cart. It first proves a valid add is
   * detected, otherwise "not in the cart" assertions could pass falsely.
   */
  product: async ({ homePage, productPage, cartPage }, use) => {
    await cartPage.clear();
    await homePage.open();
    const total = await homePage.productCount();
    let stock = 0;
    for (let i = 0; i < total && stock < quantity.minimumStockForTests; i++) {
      await homePage.openProductByIndex(i);
      stock = await productPage.stock();
    }
    expect(stock, 'No product with enough stock').toBeGreaterThanOrEqual(quantity.minimumStockForTests);
    const product = { name: await productPage.name(), stock, url: productPage.page.url() };

    await productPage.addToCart(1);
    await cartPage.openFromHeader();
    expect(await cartPage.quantityOf(product.name), 'Control: a valid add must show in the cart').toBe(1);
    await cartPage.clear();
    await productPage.navigate(product.url);
    await expect(productPage.addToCartButton).toBeVisible();
    await use(product);
  },
});

module.exports = { test, expect, env };
