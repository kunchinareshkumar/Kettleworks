const { expect } = require('@playwright/test');
const endpoints = require('../test-data/endpoints.json');

class BaseApi {
  constructor(request) {
    this.request = request;
    this.endpoints = endpoints;
  }

  url(key, id) {
    return this.endpoints[key].replace('{id}', id);
  }

  /** Positive control: if this fails, a later "denied" result would prove nothing. */
  async expectJson(responsePromise, action) {
    const res = await responsePromise;
    const hint = 'Check test-data/endpoints.json against `npm run discover` output.';
    expect(res.ok(), `Control call "${action}" failed: ${res.status()} ${res.url()}. ${hint}`).toBeTruthy();
    expect(res.headers()['content-type'] || '', `"${action}" did not return JSON. ${hint}`).toContain('json');
    return res.json();
  }
}

module.exports = { BaseApi };
