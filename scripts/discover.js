/** Records the real API calls and accessibility tree of each page: `npm run discover`. */
const fs = require('fs');
const { chromium } = require('@playwright/test');
const env = require('../utils/env');
const { LoginPage } = require('../pages/LoginPage');

(async () => {
  fs.mkdirSync('discovery', { recursive: true });
  const browser = await chromium.launch();
  const calls = [];

  for (const role of ['customer', 'admin']) {
    const page = await (await browser.newContext({ baseURL: env.baseURL })).newPage();
    page.on('response', async (res) => {
      const req = res.request();
      if (!['fetch', 'xhr'].includes(req.resourceType())) return;
      calls.push({
        role, method: req.method(), url: req.url(), status: res.status(),
        requestBody: req.postData(),
        sample: (await res.text().catch(() => '')).slice(0, 500),
      });
    });
    const dump = async (name) => {
      await page.waitForLoadState('networkidle');
      fs.writeFileSync(`discovery/${role}-${name}.yml`, await page.locator('body').ariaSnapshot());
    };

    await new LoginPage(page).login(env.users[role]);
    await page.goto('/'); await dump('shop');
    const link = page.locator('main a[href*="/product"]').first();
    if (await link.count()) {
      await link.click(); await dump('product');
      await page.getByRole('button', { name: /add to/i }).click().catch(() => {});
    }
    await page.goto('/cart'); await dump('cart');
    await page.goto('/orders'); await dump('orders');
  }

  fs.writeFileSync('discovery/api-calls.json', JSON.stringify(calls, null, 2));
  console.log(`Saved ${calls.length} API calls and page snapshots to ./discovery`);
  await browser.close();
})();
