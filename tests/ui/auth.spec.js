const { test, expect, env } = require('../../fixtures');

test.describe('Admin header', () => {
  test.use({ storageState: env.users.admin.storageState });

  test('Id_001 admin sees exactly one admin entry in the header', { tag: '@P1' }, async ({ homePage }) => {
    await homePage.open();
    await expect(homePage.header.adminEntries).toHaveCount(1);
  });
});

test('Id_002 customer sees only their own orders', { tag: '@P0' }, async ({ ordersPage }) => {
  await ordersPage.open();
  const others = (await ordersPage.customerEmails()).filter((e) => e !== env.users.customer.email.toLowerCase());
  expect(others).toEqual([]);
});
