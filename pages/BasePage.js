const { Header } = require('./components/Header');

class BasePage {
  constructor(page) {
    this.page = page;
    this.header = new Header(page);
    this.main = page.getByRole('main');
  }

  async navigate(path = '/') {
    await this.page.goto(path);
  }

  async reload() {
    await this.page.reload();
    await this.waitForNetwork();
  }

  async waitForNetwork() {
    await this.page.waitForLoadState('networkidle');
  }

  async hasHorizontalScroll() {
    return this.page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
  }
}

module.exports = { BasePage };
