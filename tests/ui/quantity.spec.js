const { test, expect } = require('../../fixtures');
const data = require('../../test-data/quantity.json');

test.describe('Quantity and inventory validation', () => {
  for (const c of data.invalid) {
    test(`${c.id} ${c.name} quantity is not added to the cart`, { tag: `@${c.priority}` }, async ({ product, productPage, cartPage }) => {
      await productPage.addToCart(c.value);
      await cartPage.openFromHeader();
      expect(c.allowedUnits).toContain(await cartPage.quantityOf(product.name));
    });
  }

  test('Id_006 quantity above available stock is rejected', { tag: '@P1' }, async ({ product, productPage, cartPage }) => {
    await productPage.addToCart(product.stock + 1);
    await cartPage.openFromHeader();
    expect(await cartPage.quantityOf(product.name)).toBe(0);
  });

  test('Id_012 repeated additions cannot exceed stock', { tag: '@P1' }, async ({ product, productPage, cartPage }) => {
    const first = Math.ceil(product.stock / 2) + 1;
    await productPage.addToCart(first);
    await productPage.addToCart(product.stock - first + 1);
    await cartPage.openFromHeader();
    expect(await cartPage.quantityOf(product.name)).toBeLessThanOrEqual(product.stock);
  });
});
