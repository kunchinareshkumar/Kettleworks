const { test, expect } = require('../../fixtures');

test.describe('Care and sizing guide', () => {
  test.beforeEach(async ({ homePage }) => homePage.openProductMatching(/cast.?iron|skillet/i));

  test('Id_039 guide opens', { tag: '@P2' }, async ({ productPage }) => {
    await productPage.openGuide();
    await expect(productPage.guideDialog).toBeVisible();
  });

  test('Id_040 guide content matches the cast-iron product', { tag: '@P2' }, async ({ productPage }) => {
    await productPage.openGuide();
    await expect(productPage.guideDialog).toContainText(/cast.?iron/i);
    await expect(productPage.guideDialog).toContainText(/season|oil|dry/i);
  });

  test('Id_041 guide closes with the close button', { tag: '@P2' }, async ({ productPage }) => {
    await productPage.openGuide();
    await productPage.closeGuideWithButton();
    await expect(productPage.guideDialog).toBeHidden();
    await productPage.addToCartButton.click({ trial: true });
  });

  test('Id_041 guide closes with the Escape key', { tag: '@P2' }, async ({ productPage }) => {
    await productPage.openGuide();
    await productPage.closeGuideWithEscape();
    await expect(productPage.guideDialog).toBeHidden();
    await productPage.addToCartButton.click({ trial: true });
  });
});
