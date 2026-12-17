const { BasePage } = require('./BasePage');

class HomePage extends BasePage {
  constructor(page) {
    super(page);
    this.searchInput = page.getByRole('searchbox').or(page.getByPlaceholder(/search/i)).or(page.getByLabel(/search/i)).first();
    this.productLinks = this.main.locator('a[href*="/product"]');
  }

  async open() {
    await this.navigate('/');
    await this.productLinks.first().waitFor();
  }

  async openProductByIndex(index = 0) {
    await this.open();
    await this.productLinks.nth(index).click();
    await this.page.waitForURL(/\/product/);
  }

  async openProductByName(name) {
    await this.open();
    await this.productLinks.filter({ hasText: name }).first().click();
    await this.page.waitForURL(/\/product/);
  }

  /** Opens a product matching the pattern, or the first product when none matches. */
  async openProductMatching(pattern) {
    await this.open();
    const match = this.productLinks.filter({ hasText: pattern });
    await ((await match.count()) ? match : this.productLinks).first().click();
    await this.page.waitForURL(/\/product/);
  }

  async productCount() {
    return this.productLinks.count();
  }

  async visibleProducts() {
    const hrefs = await this.productLinks.evaluateAll((links) => links.map((a) => a.getAttribute('href')));
    return [...new Set(hrefs)].sort();
  }

  async searchTermFromFirstProduct() {
    const name = await this.productLinks.filter({ hasText: /[a-z]{4}/i }).first().innerText();
    return name.match(/[a-z]{4,}/i)[0];
  }

  async search(term) {
    await this.searchInput.fill(term);
    await this.waitForNetwork();
  }
}

module.exports = { HomePage };
