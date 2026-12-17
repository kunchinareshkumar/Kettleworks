const { test, expect, env } = require('../../fixtures');

test.describe('Cart', () => {
  test('Id_011 header count resets when all items are removed', async ({ product, productPage, cartPage }) => {
    await productPage.addToCart(2);
    await cartPage.openFromHeader();
    await cartPage.removeAllItems();
    await expect.poll(() => cartPage.header.cartCount()).toBe(0);
  });

  test('Id_013 double-click adds the item only once', { tag: '@P2' }, async ({ product, productPage, cartPage }) => {
    await productPage.enterQuantity('1');
    await productPage.doubleClickAddToCart();
    await cartPage.openFromHeader();
    expect(await cartPage.quantityOf(product.name)).toBe(1);
  });

  test('Id_014 cart holds the selected quantity', { tag: '@P1' }, async ({ product, productPage, cartPage }) => {
    await productPage.addToCart(3);
    await cartPage.openFromHeader();
    expect(await cartPage.quantityOf(product.name)).toBe(3);
  });

  test('Id_015 header counter updates without refresh', { tag: '@P2' }, async ({ product, productPage }) => {
    await productPage.addToCart(1);
    await expect.poll(() => productPage.header.cartCount()).toBe(1);
  });

  test('Id_016 cart persists after refresh', { tag: '@P1' }, async ({ product, productPage, cartPage }) => {
    await productPage.addToCart(1);
    await cartPage.openFromHeader();
    await cartPage.reload();
    expect(await cartPage.quantityOf(product.name)).toBe(1);
  });

  test('Id_017 quantity cannot be typed into on the cart page', async ({ product, productPage, cartPage }) => {
    await productPage.addToCart(2);
    await cartPage.openFromHeader();
    expect(await cartPage.isQuantityEditable(product.name)).toBe(false);
  });
});

test.describe('Account isolation', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('Id_038 cart does not leak between accounts', { tag: '@P1' }, async ({ loginPage, homePage, productPage, cartPage }) => {
    await loginPage.login(env.users.customer2);
    await cartPage.clear();
    await cartPage.header.signOut();

    await loginPage.login(env.users.customer);
    await cartPage.clear();
    await homePage.openProductByIndex(0);
    const name = await productPage.name();
    await productPage.addToCart(1);
    await cartPage.openFromHeader();
    expect(await cartPage.quantityOf(name), 'Control: user A has the item').toBe(1);
    await cartPage.header.signOut();

    await loginPage.login(env.users.customer2);
    await cartPage.openFromHeader();
    expect(await cartPage.quantityOf(name)).toBe(0);
  });
});
