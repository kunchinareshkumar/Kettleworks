const { test, expect, env } = require('../../fixtures');
const data = require('../../test-data/reviews.json');
const { unique, repeated } = require('../../utils/data');
const { ProductPage } = require('../../pages/ProductPage');

/** Control: proves the review form locator works, so "no form for guests" is a real result. */
async function assertCustomerSeesReviewForm(browser, url) {
  const context = await browser.newContext({ storageState: env.users.customer.storageState });
  const productPage = new ProductPage(await context.newPage());
  await productPage.navigate(url);
  await expect(productPage.reviewInput, 'Control: customer sees review form').toBeVisible();
  await context.close();
}

test.describe('Guest reviews', () => {
  test.use({ storageState: { cookies: [], origins: [] } });
  test.beforeEach(async ({ homePage }) => homePage.openProductByIndex(0));

  test('Id_028 guest cannot publish a review', { tag: '@P0' }, async ({ productPage, browser }) => {
    await assertCustomerSeesReviewForm(browser, productPage.page.url());
    const text = unique(data.valid);
    if (await productPage.canWriteReview()) await productPage.submitReview(text, data.reviewerName);
    await productPage.reload();
    await expect(productPage.reviewWith(text)).toHaveCount(0);
  });

  test('Id_029 guest review is never labelled Verified buyer', { tag: '@P0' }, async ({ productPage, browser }) => {
    await assertCustomerSeesReviewForm(browser, productPage.page.url());
    const text = unique(data.valid);
    if (await productPage.canWriteReview()) await productPage.submitReview(text, data.reviewerName);
    await expect(productPage.verifiedBadgeOn(text)).toHaveCount(0);
  });
});

test.describe('Review content rules', () => {
  test.beforeEach(async ({ homePage }) => homePage.openProductByIndex(0));

  for (const c of data.rejected) {
    test(`${c.id} ${c.name} review is not published`, { tag: `@${c.priority}` }, async ({ productPage }) => {
      await productPage.waitForNetwork();
      const before = await productPage.reviews.count();
      await productPage.submitReview(repeated(c));
      await expect(productPage.reviews).toHaveCount(before);
    });
  }

  test('Id_031 unbroken review text wraps inside the page', { tag: '@P1' }, async ({ productPage }) => {
    const text = repeated(data.unbroken);
    await productPage.submitReview(text);
    await expect(productPage.reviewWith(text.slice(0, 20)).first()).toBeVisible();
    expect(await productPage.hasHorizontalScroll()).toBe(false);
  });

  test('Id_034 long review collapses with Read more / Show less', { tag: '@P1' }, async ({ productPage }) => {
    const text = unique(repeated(data.collapsible));
    await productPage.submitReview(text);
    const preview = text.slice(0, 40);
    await expect(productPage.readMoreOn(preview).first()).toBeVisible();
    await productPage.readMoreOn(preview).first().click();
    await expect(productPage.showLessOn(preview).first()).toBeVisible();
  });

  test('Id_053 stored XSS payload never executes', { tag: '@P0' }, async ({ productPage }) => {
    const dialogs = productPage.watchForDialogs();
    await productPage.submitReview(`${data.xssPayload} safe text`);
    await productPage.reload();
    expect(dialogs.opened).toBe(false);
    expect(await productPage.injectedScriptRan()).toBe(false);
    await expect(productPage.injectedImages).toHaveCount(0);
  });
});
