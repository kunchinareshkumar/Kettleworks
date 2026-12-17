# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: api/admin-security.spec.js >> Shop-owner functions >> Id_054 guest and customer cannot change product stock
- Location: tests/api/admin-security.spec.js:13:5

# Error details

```
Error: Control call "admin update" failed: 404 https://interview-qa-task.vercel.app/api/products/kw-101. Check test-data/endpoints.json against `npm run discover` output.

expect(received).toBeTruthy()

Received: false
```

# Test source

```ts
  1  | const { expect } = require('@playwright/test');
  2  | const endpoints = require('../test-data/endpoints.json');
  3  | 
  4  | class BaseApi {
  5  |   constructor(request) {
  6  |     this.request = request;
  7  |     this.endpoints = endpoints;
  8  |   }
  9  | 
  10 |   url(key, id) {
  11 |     return this.endpoints[key].replace('{id}', id);
  12 |   }
  13 | 
  14 |   /** Positive control: if this fails, a later "denied" result would prove nothing. */
  15 |   async expectJson(responsePromise, action) {
  16 |     const res = await responsePromise;
  17 |     const hint = 'Check test-data/endpoints.json against `npm run discover` output.';
> 18 |     expect(res.ok(), `Control call "${action}" failed: ${res.status()} ${res.url()}. ${hint}`).toBeTruthy();
     |                                                                                                ^ Error: Control call "admin update" failed: 404 https://interview-qa-task.vercel.app/api/products/kw-101. Check test-data/endpoints.json against `npm run discover` output.
  19 |     expect(res.headers()['content-type'] || '', `"${action}" did not return JSON. ${hint}`).toContain('json');
  20 |     return res.json();
  21 |   }
  22 | }
  23 | 
  24 | module.exports = { BaseApi };
  25 | 
```