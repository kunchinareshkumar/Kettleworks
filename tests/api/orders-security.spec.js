const { test, expect } = require('../../fixtures');
const payloads = require('../../test-data/api-payloads.json');
const { expectDenied } = require('../../utils/assertions');

test.describe('Orders authorization', () => {
  let order;

  test.beforeEach(async ({ customerApi }) => {
    const [product] = await customerApi.products.getAll();
    order = await customerApi.orders.place(customerApi.orders.payload(product.id));
    await customerApi.orders.getById(order.id); // control: owner can read it
  });

  test('Id_002 customer API returns only own orders', { tag: '@P0' }, async ({ customer2Api }) => {
    const orders = await customer2Api.orders.getAll();
    expect(orders.map((o) => o.id)).not.toContain(order.id);
    expectDenied(await customer2Api.orders.get(order.id), { allow404: true });
  });

  test('Id_043 guest cannot read orders', { tag: '@P0' }, async ({ guestApi }) => {
    expectDenied(await guestApi.orders.list());
    expectDenied(await guestApi.orders.get(order.id), { allow404: true });
  });

  test('Id_044 guest responses expose no customer data', { tag: '@P0' }, async ({ guestApi }) => {
    for (const res of [await guestApi.orders.list(), await guestApi.orders.get(order.id)]) {
      const body = await res.text();
      for (const secret of [payloads.customer.email, payloads.customer.phone, payloads.customer.address]) {
        expect(body).not.toContain(secret);
      }
    }
  });

  test('Id_051 guest and other customers cannot cancel an order', { tag: '@P0' }, async ({ guestApi, customer2Api, adminApi }) => {
    expectDenied(await guestApi.orders.update(order.id, payloads.cancelOrder), { allow404: true });
    expectDenied(await customer2Api.orders.update(order.id, payloads.cancelOrder), { allow404: true });
    expect((await adminApi.orders.getById(order.id)).status).not.toMatch(/cancel/i);
  });

  test('Id_052 guest cannot modify an order', { tag: '@P0' }, async ({ guestApi, adminApi }) => {
    expectDenied(await guestApi.orders.update(order.id, payloads.editOrder), { allow404: true });
    const after = await adminApi.orders.getById(order.id);
    expect(JSON.stringify(after)).not.toContain(payloads.editOrder.customer.address);
  });
});
