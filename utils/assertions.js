const { expect } = require('@playwright/test');

/** Unauthorised calls must get 401/403. Allow 404 only after a control proved the route exists. */
function expectDenied(res, { allow404 = false } = {}) {
  expect(allow404 ? [401, 403, 404] : [401, 403], `Expected denial from ${res.url()}`).toContain(res.status());
}

function expectRejected(res) {
  expect([400, 409, 422], `Expected validation rejection from ${res.url()}`).toContain(res.status());
}

module.exports = { expectDenied, expectRejected };
