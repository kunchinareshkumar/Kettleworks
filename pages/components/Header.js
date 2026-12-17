class Header {
  constructor(page) {
    const navigation = page.getByRole('banner').getByRole('navigation');
    this.cartLink = navigation.getByRole('link', { name: /^Cart \d+$/ });
    this.signInLink = navigation.getByRole('link', { name: 'Sign in', exact: true });
    this.signOutControl = navigation.getByRole('button', { name: 'Sign out', exact: true })
      .or(navigation.getByRole('link', { name: 'Sign out', exact: true }));
    this.adminEntries = navigation.getByRole('link', { name: 'Admin', exact: true });
  }

  async cartCount() {
    const text = await this.cartLink.innerText();
    return Number((text.match(/\d+/) || [0])[0]);
  }

  async openCart() {
    await this.cartLink.click();
  }

  async signOut() {
    await this.signOutControl.first().click();
    await this.signInLink.waitFor();
  }
}

module.exports = { Header };
