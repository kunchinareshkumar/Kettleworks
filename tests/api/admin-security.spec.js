const { test, expect } = require('../../fixtures');
const payloads = require('../../test-data/api-payloads.json');
const { expectDenied } = require('../../utils/assertions');

test.describe('Shop-owner functions', () => {
  test('Id_045 guest cannot reach admin functionality', { tag: '@P0' }, async ({ guestApi, adminApi }) => {
    await adminApi.orders.getAll(); // control
    expectDenied(await guestApi.orders.list());
    expectDenied(await guestApi.products.create(guestApi.products.newTempProduct()));
  });

  for (const c of payloads.protectedProductFields) {
    test(`${c.id} guest and customer cannot change product ${c.field}`, { tag: '@P0' }, async ({ guestApi, customerApi, adminApi }) => {
      const [item] = await adminApi.products.getAll();
      const original = item[c.field];
      try {
        await adminApi.products.expectJson(adminApi.products.update(item.id, { [c.field]: original }), 'admin update');
        expectDenied(await guestApi.products.update(item.id, { [c.field]: c.attackValue }));
        expectDenied(await customerApi.products.update(item.id, { [c.field]: c.attackValue }));
        const [after] = await adminApi.products.getAll();
        expect(after[c.field]).toBe(original);
      } finally {
        await adminApi.products.update(item.id, { [c.field]: original });
      }
    });
  }

  test('Id_047 guest and customer cannot delete a product', { tag: '@P0' }, async ({ guestApi, customerApi, adminApi }) => {
    const temp = await adminApi.products.createTemp(); // never touch real catalogue data
    try {
      expectDenied(await guestApi.products.remove(temp.id));
      expectDenied(await customerApi.products.remove(temp.id));
      expect((await adminApi.products.getAll()).map((p) => p.id)).toContain(temp.id);
    } finally {
      await adminApi.products.remove(temp.id);
    }
  });
});
