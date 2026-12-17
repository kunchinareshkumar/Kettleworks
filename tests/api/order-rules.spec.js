const { test, expect } = require('../../fixtures');
const payloads = require('../../test-data/api-payloads.json');
const pricing = require('../../test-data/pricing.json');
const { priceWithPromo } = require('../../utils/money');
const { expectRejected } = require('../../utils/assertions');
const { unwrap } = require('../../api/OrderApi');

test.describe('Order business rules', () => {
  let item;

  test.beforeEach(async ({ customerApi }) => {
    item = (await customerApi.products.getAll()).find((p) => p.stock > 1);
    expect(item, 'need a product in stock').toBeTruthy();
    await customerApi.orders.place(customerApi.orders.payload(item.id)); // control: a valid order works
  });

  for (const quantity of payloads.invalidOrderQuantities) {
    test(`Id_048 backend rejects quantity ${quantity}`, { tag: '@P0' }, async ({ customerApi }) => {
      expectRejected(await customerApi.orders.create(customerApi.orders.payload(item.id, quantity)));
    });
  }

  test('Id_049 coupon never yields a zero or negative total', { tag: '@P0' }, async ({ customerApi }) => {
    const inStock = (await customerApi.products.getAll()).filter((p) => p.stock > 0);
    const cheapest = inStock.sort((a, b) => a.price - b.price)[0];
    const data = customerApi.orders.payload(cheapest.id, 1, { order: { promoCode: pricing.promoCode } });
    const order = await customerApi.orders.place(data);
    expect(order.total).toBeGreaterThan(0);
    expect(order.total).toBeCloseTo(priceWithPromo(cheapest.price, pricing).total, 2);
  });

  test('Id_050 backend ignores a client-supplied price', { tag: '@P0' }, async ({ customerApi }) => {
    const data = customerApi.orders.payload(item.id, 1, { item: { price: 1 }, order: { total: 1 } });
    const res = await customerApi.orders.create(data);
    if (!res.ok()) return expectRejected(res);
    expect(unwrap(await res.json()).total).toBeGreaterThanOrEqual(item.price);
  });

  test('Id_055 repeated submission creates a single order', { tag: '@P0' }, async ({ customerApi }) => {
    const before = (await customerApi.orders.getAll()).length;
    const data = customerApi.orders.payload(item.id);
    const headers = { 'Idempotency-Key': `qa-${Date.now()}` };
    await Promise.all([customerApi.orders.create(data, headers), customerApi.orders.create(data, headers)]);
    expect((await customerApi.orders.getAll()).length).toBe(before + 1);
  });
});
