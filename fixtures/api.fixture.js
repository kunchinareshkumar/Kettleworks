const { test: base, expect } = require('@playwright/test');
const env = require('../utils/env');
const { ProductApi } = require('../api/ProductApi');
const { OrderApi } = require('../api/OrderApi');
const { ReviewApi } = require('../api/ReviewApi');

const apiFor = (role) => async ({ playwright }, use) => {
  const request = await playwright.request.newContext({
    baseURL: env.baseURL,
    storageState: role ? env.users[role].storageState : { cookies: [], origins: [] },
  });
  await use({ products: new ProductApi(request), orders: new OrderApi(request), reviews: new ReviewApi(request) });
  await request.dispose();
};

const test = base.extend({
  guestApi: apiFor(null),
  adminApi: apiFor('admin'),
  customerApi: apiFor('customer'),
  customer2Api: apiFor('customer2'),
});

module.exports = { test, expect, env };
