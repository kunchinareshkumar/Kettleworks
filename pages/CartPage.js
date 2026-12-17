const { BasePage } = require('./BasePage');
const { toNumber } = require('../utils/money');

class CartPage extends BasePage {
  constructor(page) {
    super(page);
    this.loadingMessage = page.getByText(/loading your cart/i);
    this.lines = page.getByTestId('cart-line').or(this.main.getByRole('listitem'));
    this.removeButtons = this.main.getByRole('button', { name: /remove(?!.*(code|promo|coupon))/i });
    this.promoInput = page.getByLabel(/promo|coupon|discount code/i).or(page.getByPlaceholder(/promo|coupon|code/i)).first();
    this.applyButton = page.getByRole('button', { name: /apply( code)?$/i });
    this.removeCodeButton = page.getByRole('button', { name: /(remove|clear).*(code|promo|coupon)/i });
    this.appliedStatus = this.main.getByText(/applied/i).first();
    this.discountLines = this.main.getByText(/discount \(|^discount/i);
    this.discountWithPercentage = this.main.getByText(/discount.*SAVE10.*10\s?%/i).first();
  }

  async open() {
    await this.navigate('/cart');
    await this.waitUntilReady();
  }

  /** Goes through the header link, so client-side state is kept (no full reload). */
  async openFromHeader() {
    await this.header.openCart();
    await this.waitUntilReady();
  }

  async waitUntilReady() {
    await this.loadingMessage.waitFor({ state: 'hidden' });
    await this.waitForNetwork();
  }

  async reload() {
    await super.reload();
    await this.waitUntilReady();
  }

  async removeAllItems() {
    let count = await this.removeButtons.count();
    while (count > 0) {
      await this.removeButtons.first().click();
      await this.removeButtons.nth(count - 1).waitFor({ state: 'detached' });
      count = await this.removeButtons.count();
    }
  }

  async clear() {
    await this.open();
    await this.removeAllItems();
  }

  lineFor(productName) {
    return this.lines.filter({ hasText: productName });
  }

  quantityFieldFor(productName) {
    const line = this.lineFor(productName).first();
    return line.getByTestId('line-quantity').or(line.getByRole('spinbutton')).first();
  }

  async quantityOf(productName) {
    let total = 0;
    for (const line of await this.lineFor(productName).all()) {
      const field = line.getByTestId('line-quantity').or(line.getByRole('spinbutton')).first();
      const isInput = await field.evaluate((el) => el.tagName === 'INPUT');
      total += Number(isInput ? await field.inputValue() : (await field.innerText()).match(/\d+/)[0]);
    }
    return total;
  }

  async isQuantityEditable(productName) {
    const field = this.quantityFieldFor(productName);
    await field.waitFor();
    return field.evaluate((el) => el.matches('input:not([readonly]):not([disabled]), textarea, [contenteditable="true"]'));
  }

  thumbnailFor(productName) {
    return this.lineFor(productName).first().locator('img, [role="img"]').first();
  }

  async amount(label) {
    const row = this.main.locator('div, li, tr, p')
      .filter({ hasText: label })
      .filter({ hasText: /[$₹£€]\s?\d/ })
      .last();
    return toNumber(await row.innerText());
  }

  subtotal() { return this.amount(/^\s*subtotal/i); }
  discount() { return this.amount(/^\s*discount(?!ed)/i); }
  discountedSubtotal() { return this.amount(/discounted subtotal|taxable/i); }
  gst() { return this.amount(/gst/i); }
  grandTotal() { return this.amount(/^\s*(grand )?total/i); }

  async applyPromo(code) {
    await this.promoInput.fill(code);
    await this.applyButton.click();
    await this.waitForNetwork();
    await this.main.getByText(/discount/i).first().waitFor();
  }

  async removePromo() {
    await this.removeCodeButton.click();
  }

  async promoControlBoxes() {
    return { input: await this.promoInput.boundingBox(), button: await this.applyButton.boundingBox() };
  }
}

module.exports = { CartPage };
