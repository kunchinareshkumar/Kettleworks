# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: ui/reviews.spec.js >> Review content rules >> Id_034 long review collapses with Read more / Show less
- Location: tests/ui/reviews.spec.js:54:3

# Error details

```
TimeoutError: locator.fill: Timeout 10000ms exceeded.
Call log:
  - waiting for getByLabel(/^(your )?(review|comment)/i)

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - banner [ref=e2]:
    - generic [ref=e3]:
      - link "Kettleworks" [ref=e4] [cursor=pointer]:
        - /url: /
      - navigation [ref=e5]:
        - link "Shop" [ref=e6] [cursor=pointer]:
          - /url: /
        - link "Orders" [ref=e7] [cursor=pointer]:
          - /url: /orders
        - link "customer" [ref=e8] [cursor=pointer]:
          - /url: /account
        - button "Sign out" [ref=e9] [cursor=pointer]
        - link "Cart 0" [ref=e10] [cursor=pointer]:
          - /url: /cart
          - text: Cart
          - generic [ref=e11]: "0"
  - main [ref=e12]:
    - paragraph [ref=e13]:
      - link "Shop" [ref=e14] [cursor=pointer]:
        - /url: /
      - text: / Cookware
    - generic [ref=e15]:
      - generic [ref=e16]:
        - generic [aria-hidden] [ref=e17]: C
        - heading "Cast Iron Kadai, 24cm" [level=1] [ref=e18]
        - paragraph [ref=e19]: Pre-seasoned, oven safe to 260C. Gets better with every fry.
        - paragraph [ref=e20]: Weight 3.1 kg · Ships in 2 to 4 working days
        - heading "Reviews" [level=2] [ref=e21]
        - paragraph [ref=e22]: No reviews yet. Yours would be the first.
        - generic [ref=e23]:
          - generic [ref=e24]: Write a review
          - textbox "Write a review" [ref=e25]:
            - /placeholder: How has it held up?
        - button "Post review" [ref=e26] [cursor=pointer]
      - complementary [ref=e27]:
        - generic [ref=e28]: ₹2,450
        - generic [ref=e29]: Inclusive of 18% GST
        - paragraph [ref=e30]: 8 in stock
        - generic [ref=e31]:
          - generic [ref=e32]: Quantity
          - textbox "Quantity" [ref=e33]: "1"
        - button "Add to cart" [ref=e34] [cursor=pointer]
        - button "Care and sizing guide" [ref=e35] [cursor=pointer]
  - contentinfo [ref=e36]: Kettleworks is a practice environment. No orders are dispatched and no payment is taken.
  - alert [ref=e37]
```

# Test source

```ts
  1   | const { BasePage } = require('./BasePage');
  2   | 
  3   | class ProductPage extends BasePage {
  4   |   constructor(page) {
  5   |     super(page);
  6   |     this.title = page.getByRole('heading', { level: 1 });
  7   |     this.quantityInput = page.getByLabel(/quantity|qty/i);
  8   |     this.addToCartButton = page.getByRole('button', { name: /add to (cart|basket)/i });
  9   |     this.stockLabel = page.getByText(/\d+\s*(in stock|left|available)|in stock:?\s*\d+|out of stock/i).first();
  10  | 
  11  |     // Care and sizing guide
  12  |     this.guideLink = page.getByRole('link', { name: /care and sizing/i })
  13  |       .or(page.getByRole('button', { name: /care and sizing/i }));
  14  |     this.guideDialog = page.getByRole('dialog');
  15  |     this.guideCloseButton = this.guideDialog.getByRole('button', { name: /close|dismiss|×/i }).first();
  16  | 
  17  |     // Reviews
  18  |     this.reviewerNameInput = page.getByLabel(/^(your )?name/i);
  19  |     this.reviewInput = page.getByLabel(/^(your )?(review|comment)/i);
  20  |     this.submitReviewButton = page.getByRole('button', { name: /(submit|post|publish).*review|^(submit|post|publish)$/i });
  21  |     this.reviews = page.getByTestId('review').or(page.getByRole('article'));
  22  |   }
  23  | 
  24  |   async name() {
  25  |     return (await this.title.innerText()).trim();
  26  |   }
  27  | 
  28  |   async stock() {
  29  |     const text = await this.stockLabel.innerText();
  30  |     return /out of stock/i.test(text) ? 0 : Number(text.match(/\d+/)[0]);
  31  |   }
  32  | 
  33  |   /** Types raw text, including values that fill() refuses on number inputs. */
  34  |   async enterQuantity(value) {
  35  |     await this.quantityInput.click();
  36  |     await this.quantityInput.press('ControlOrMeta+a');
  37  |     await this.quantityInput.press('Delete');
  38  |     if (value !== '') await this.quantityInput.pressSequentially(value);
  39  |   }
  40  | 
  41  |   async addToCart(quantity) {
  42  |     if (quantity !== undefined) await this.enterQuantity(String(quantity));
  43  |     if (await this.addToCartButton.isEnabled()) await this.addToCartButton.click();
  44  |     await this.waitForNetwork();
  45  |   }
  46  | 
  47  |   async doubleClickAddToCart() {
  48  |     await this.addToCartButton.dblclick();
  49  |     await this.waitForNetwork();
  50  |   }
  51  | 
  52  |   async openGuide() {
  53  |     await this.guideLink.click();
  54  |     await this.guideDialog.waitFor();
  55  |   }
  56  | 
  57  |   async closeGuideWithButton() {
  58  |     await this.guideCloseButton.click();
  59  |   }
  60  | 
  61  |   async closeGuideWithEscape() {
  62  |     await this.page.keyboard.press('Escape');
  63  |   }
  64  | 
  65  |   async submitReview(text, reviewerName) {
  66  |     if (reviewerName && (await this.reviewerNameInput.isVisible())) await this.reviewerNameInput.fill(reviewerName);
> 67  |     await this.reviewInput.fill(text);
      |                            ^ TimeoutError: locator.fill: Timeout 10000ms exceeded.
  68  |     await this.submitReviewButton.click();
  69  |     await this.waitForNetwork();
  70  |   }
  71  | 
  72  |   async canWriteReview() {
  73  |     await this.waitForNetwork();
  74  |     return this.reviewInput.isVisible();
  75  |   }
  76  | 
  77  |   reviewWith(text) {
  78  |     return this.reviews.filter({ hasText: text });
  79  |   }
  80  | 
  81  |   verifiedBadgeOn(text) {
  82  |     return this.reviewWith(text).getByText(/verified buyer/i);
  83  |   }
  84  | 
  85  |   readMoreOn(text) {
  86  |     return this.reviewWith(text).getByRole('button', { name: /read more|show more/i });
  87  |   }
  88  | 
  89  |   showLessOn(text) {
  90  |     return this.reviewWith(text).getByRole('button', { name: /show less|read less/i });
  91  |   }
  92  | 
  93  |   /** Watches for script execution from an injected payload. Call before submitting it. */
  94  |   watchForDialogs() {
  95  |     const state = { opened: false };
  96  |     this.page.on('dialog', async (dialog) => {
  97  |       state.opened = true;
  98  |       await dialog.dismiss();
  99  |     });
  100 |     return state;
  101 |   }
  102 | 
  103 |   async injectedScriptRan() {
  104 |     return this.page.evaluate(() => window.__xss !== undefined);
  105 |   }
  106 | 
  107 |   get injectedImages() {
  108 |     return this.page.locator('img[src="x"]');
  109 |   }
  110 | }
  111 | 
  112 | module.exports = { ProductPage };
  113 | 
```