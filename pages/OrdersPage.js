const { BasePage } = require('./BasePage');

class OrdersPage extends BasePage {
  constructor(page) {
    super(page);
    this.loadingMessage = page.getByText(/loading orders/i);
  }

  async open() {
    await this.navigate('/orders');
    await this.waitForNetwork();
    await this.loadingMessage.waitFor({ state: 'hidden' });
  }

  async customerEmails() {
    const text = await this.main.innerText();
    return (text.match(/[\w.+-]+@[\w-]+\.[\w.]+/g) || []).map((email) => email.toLowerCase());
  }
}

module.exports = { OrdersPage };
