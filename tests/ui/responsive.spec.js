const { test, expect } = require('../../fixtures');
const { mobile } = require('../../test-data/viewports.json');

for (const viewport of mobile) {
  test.describe(`Mobile ${viewport.width}px`, () => {
    test.use({ viewport });

    test(`Id_035 no horizontal scroll at ${viewport.width}px`, { tag: '@P2' }, async ({ homePage, productPage, cartPage }) => {
      await homePage.open();
      expect(await homePage.hasHorizontalScroll(), 'home').toBe(false);
      await homePage.openProductByIndex(0);
      expect(await productPage.hasHorizontalScroll(), 'product').toBe(false);
      await cartPage.open();
      expect(await cartPage.hasHorizontalScroll(), 'cart').toBe(false);
    });

    test(`Id_036 Add to cart is usable at ${viewport.width}px`, { tag: '@P1' }, async ({ homePage, productPage }) => {
      await homePage.openProductByIndex(0);
      await productPage.addToCartButton.scrollIntoViewIfNeeded();
      await expect(productPage.addToCartButton).toBeInViewport({ ratio: 1 });
      await productPage.addToCartButton.tap();
      await expect.poll(() => productPage.header.cartCount()).toBeGreaterThan(0);
    });
  });
}
