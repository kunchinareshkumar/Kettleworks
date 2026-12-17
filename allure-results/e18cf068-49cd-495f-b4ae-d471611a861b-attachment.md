# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: ui/reviews.spec.js >> Guest reviews >> Id_029 guest review is never labelled Verified buyer
- Location: tests/ui/reviews.spec.js:27:3

# Error details

```
Error: Control: customer sees review form

expect(locator).toBeVisible() failed

Locator: getByLabel(/^(your )?(review|comment)/i)
Expected: visible
Timeout: 8000ms
Error: element(s) not found

Call log:
  - Control: customer sees review form getByLabel(/^(your )?(review|comment)/i) with timeout 8000ms
  - waiting for getByLabel(/^(your )?(review|comment)/i)

```

```yaml
- banner:
  - link "Kettleworks":
    - /url: /
  - navigation:
    - link "Shop":
      - /url: /
    - link "Orders":
      - /url: /orders
    - link "customer":
      - /url: /account
    - button "Sign out"
    - link "Cart 0":
      - /url: /cart
- main:
  - paragraph:
    - link "Shop":
      - /url: /
    - text: / Cookware
  - heading "Cast Iron Kadai, 24cm" [level=1]
  - paragraph: Pre-seasoned, oven safe to 260C. Gets better with every fry.
  - paragraph: Weight 3.1 kg · Ships in 2 to 4 working days
  - heading "Reviews" [level=2]
  - paragraph: No reviews yet. Yours would be the first.
  - text: Write a review
  - textbox "Write a review":
    - /placeholder: How has it held up?
  - button "Post review"
  - complementary:
    - text: ₹2,450 Inclusive of 18% GST
    - paragraph: 8 in stock
    - text: Quantity
    - textbox "Quantity": "1"
    - button "Add to cart"
    - button "Care and sizing guide"
- contentinfo: Kettleworks is a practice environment. No orders are dispatched and no payment is taken.
- alert
```

# Test source

```ts
  1  | const { test, expect, env } = require('../../fixtures');
  2  | const data = require('../../test-data/reviews.json');
  3  | const { unique, repeated } = require('../../utils/data');
  4  | const { ProductPage } = require('../../pages/ProductPage');
  5  | 
  6  | /** Control: proves the review form locator works, so "no form for guests" is a real result. */
  7  | async function assertCustomerSeesReviewForm(browser, url) {
  8  |   const context = await browser.newContext({ storageState: env.users.customer.storageState });
  9  |   const productPage = new ProductPage(await context.newPage());
  10 |   await productPage.navigate(url);
> 11 |   await expect(productPage.reviewInput, 'Control: customer sees review form').toBeVisible();
     |                                                                               ^ Error: Control: customer sees review form
  12 |   await context.close();
  13 | }
  14 | 
  15 | test.describe('Guest reviews', () => {
  16 |   test.use({ storageState: { cookies: [], origins: [] } });
  17 |   test.beforeEach(async ({ homePage }) => homePage.openProductByIndex(0));
  18 | 
  19 |   test('Id_028 guest cannot publish a review', { tag: '@P0' }, async ({ productPage, browser }) => {
  20 |     await assertCustomerSeesReviewForm(browser, productPage.page.url());
  21 |     const text = unique(data.valid);
  22 |     if (await productPage.canWriteReview()) await productPage.submitReview(text, data.reviewerName);
  23 |     await productPage.reload();
  24 |     await expect(productPage.reviewWith(text)).toHaveCount(0);
  25 |   });
  26 | 
  27 |   test('Id_029 guest review is never labelled Verified buyer', { tag: '@P0' }, async ({ productPage, browser }) => {
  28 |     await assertCustomerSeesReviewForm(browser, productPage.page.url());
  29 |     const text = unique(data.valid);
  30 |     if (await productPage.canWriteReview()) await productPage.submitReview(text, data.reviewerName);
  31 |     await expect(productPage.verifiedBadgeOn(text)).toHaveCount(0);
  32 |   });
  33 | });
  34 | 
  35 | test.describe('Review content rules', () => {
  36 |   test.beforeEach(async ({ homePage }) => homePage.openProductByIndex(0));
  37 | 
  38 |   for (const c of data.rejected) {
  39 |     test(`${c.id} ${c.name} review is not published`, { tag: `@${c.priority}` }, async ({ productPage }) => {
  40 |       await productPage.waitForNetwork();
  41 |       const before = await productPage.reviews.count();
  42 |       await productPage.submitReview(repeated(c));
  43 |       await expect(productPage.reviews).toHaveCount(before);
  44 |     });
  45 |   }
  46 | 
  47 |   test('Id_031 unbroken review text wraps inside the page', { tag: '@P1' }, async ({ productPage }) => {
  48 |     const text = repeated(data.unbroken);
  49 |     await productPage.submitReview(text);
  50 |     await expect(productPage.reviewWith(text.slice(0, 20)).first()).toBeVisible();
  51 |     expect(await productPage.hasHorizontalScroll()).toBe(false);
  52 |   });
  53 | 
  54 |   test('Id_034 long review collapses with Read more / Show less', { tag: '@P1' }, async ({ productPage }) => {
  55 |     const text = unique(repeated(data.collapsible));
  56 |     await productPage.submitReview(text);
  57 |     const preview = text.slice(0, 40);
  58 |     await expect(productPage.readMoreOn(preview).first()).toBeVisible();
  59 |     await productPage.readMoreOn(preview).first().click();
  60 |     await expect(productPage.showLessOn(preview).first()).toBeVisible();
  61 |   });
  62 | 
  63 |   test('Id_053 stored XSS payload never executes', { tag: '@P0' }, async ({ productPage }) => {
  64 |     const dialogs = productPage.watchForDialogs();
  65 |     await productPage.submitReview(`${data.xssPayload} safe text`);
  66 |     await productPage.reload();
  67 |     expect(dialogs.opened).toBe(false);
  68 |     expect(await productPage.injectedScriptRan()).toBe(false);
  69 |     await expect(productPage.injectedImages).toHaveCount(0);
  70 |   });
  71 | });
  72 | 
```