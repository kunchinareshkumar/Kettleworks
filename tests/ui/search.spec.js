const { test, expect } = require('../../fixtures');

test('Id_037 search filters products', async ({ homePage }) => {
  await homePage.open();
  const all = await homePage.visibleProducts();
  const term = await homePage.searchTermFromFirstProduct();

  await homePage.search(term);
  await expect.poll(() => homePage.visibleProducts()).not.toHaveLength(0);
  const results = await homePage.visibleProducts();

  await homePage.search('');
  await expect.poll(() => homePage.visibleProducts()).toEqual(all);

  expect(results.length).toBeGreaterThan(0);
});
 