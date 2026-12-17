const { test, expect } = require('../../fixtures');

test('Id_003 restoring stock removes the out-of-stock state', { tag: '@P0' }, async ({ adminApi, homePage, productPage }) => {
  const [item] = await adminApi.products.getAll();
  try {
    await adminApi.products.expectJson(adminApi.products.update(item.id, { stock: 0 }), 'set stock 0');
    await adminApi.products.expectJson(adminApi.products.update(item.id, { stock: 8 }), 'restore stock');

    await homePage.openProductByName(item.name);
    await expect(productPage.addToCartButton).toBeEnabled();
    expect(await productPage.stock()).toBe(8);
  } finally {
    await adminApi.products.update(item.id, { stock: item.stock });
  }
});
