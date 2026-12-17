const { BasePage } = require('./BasePage');

class ProductPage extends BasePage {
  constructor(page) {
    super(page);
    this.title = page.getByRole('heading', { level: 1 });
    this.quantityInput = page.getByLabel(/quantity|qty/i);
    this.addToCartButton = page.getByRole('button', { name: /add to (cart|basket)/i });
    this.stockLabel = page.getByText(/\d+\s*(in stock|left|available)|in stock:?\s*\d+|out of stock/i).first();

    // Care and sizing guide
    this.guideLink = page.getByRole('link', { name: /care and sizing/i })
      .or(page.getByRole('button', { name: /care and sizing/i }));
    this.guideDialog = page.getByRole('dialog');
    this.guideCloseButton = this.guideDialog.getByRole('button', { name: /close|dismiss|×/i }).first();

    // Reviews
    this.reviewerNameInput = page.getByLabel(/^(your )?name/i);
    this.reviewInput = page.getByLabel(/^(your )?(review|comment)/i);
    this.submitReviewButton = page.getByRole('button', { name: /(submit|post|publish).*review|^(submit|post|publish)$/i });
    this.reviews = page.getByTestId('review').or(page.getByRole('article'));
  }

  async name() {
    return (await this.title.innerText()).trim();
  }

  async stock() {
    const text = await this.stockLabel.innerText();
    return /out of stock/i.test(text) ? 0 : Number(text.match(/\d+/)[0]);
  }

  /** Types raw text, including values that fill() refuses on number inputs. */
  async enterQuantity(value) {
    await this.quantityInput.click();
    await this.quantityInput.press('ControlOrMeta+a');
    await this.quantityInput.press('Delete');
    if (value !== '') await this.quantityInput.pressSequentially(value);
  }

  async addToCart(quantity) {
    if (quantity !== undefined) await this.enterQuantity(String(quantity));
    if (await this.addToCartButton.isEnabled()) await this.addToCartButton.click();
    await this.waitForNetwork();
  }

  async doubleClickAddToCart() {
    await this.addToCartButton.dblclick();
    await this.waitForNetwork();
  }

  async openGuide() {
    await this.guideLink.click();
    await this.guideDialog.waitFor();
  }

  async closeGuideWithButton() {
    await this.guideCloseButton.click();
  }

  async closeGuideWithEscape() {
    await this.page.keyboard.press('Escape');
  }

  async submitReview(text, reviewerName) {
    if (reviewerName && (await this.reviewerNameInput.isVisible())) await this.reviewerNameInput.fill(reviewerName);
    await this.reviewInput.fill(text);
    await this.submitReviewButton.click();
    await this.waitForNetwork();
  }

  async canWriteReview() {
    await this.waitForNetwork();
    return this.reviewInput.isVisible();
  }

  reviewWith(text) {
    return this.reviews.filter({ hasText: text });
  }

  verifiedBadgeOn(text) {
    return this.reviewWith(text).getByText(/verified buyer/i);
  }

  readMoreOn(text) {
    return this.reviewWith(text).getByRole('button', { name: /read more|show more/i });
  }

  showLessOn(text) {
    return this.reviewWith(text).getByRole('button', { name: /show less|read less/i });
  }

  /** Watches for script execution from an injected payload. Call before submitting it. */
  watchForDialogs() {
    const state = { opened: false };
    this.page.on('dialog', async (dialog) => {
      state.opened = true;
      await dialog.dismiss();
    });
    return state;
  }

  async injectedScriptRan() {
    return this.page.evaluate(() => window.__xss !== undefined);
  }

  get injectedImages() {
    return this.page.locator('img[src="x"]');
  }
}

module.exports = { ProductPage };
