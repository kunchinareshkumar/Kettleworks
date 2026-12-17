const { test, expect } = require('../../fixtures');
const pricing = require('../../test-data/pricing.json');
const { priceWithPromo, round } = require('../../utils/money');

test.describe('Promo code and order summary', () => {
  test.beforeEach(async ({ product, productPage, cartPage }) => {
    await productPage.addToCart(1);
    await cartPage.openFromHeader();
  });

  async function applyPromo(cartPage) {
    const subtotal = await cartPage.subtotal();
    await cartPage.applyPromo(pricing.promoCode);
    return { subtotal, expected: priceWithPromo(subtotal, pricing) };
  }

  test('Id_018 SAVE10 gives exactly 10% discount', { tag: '@P0' }, async ({ cartPage }) => {
    const { expected } = await applyPromo(cartPage);
    expect(await cartPage.discount()).toBeCloseTo(expected.discount, 2);
  });

  test('Id_019 GST is charged on the discounted subtotal', { tag: '@P0' }, async ({ cartPage }) => {
    const { expected } = await applyPromo(cartPage);
    expect(await cartPage.gst()).toBeCloseTo(expected.gst, 2);
  });

  test('Id_020 grand total is correct after promo', { tag: '@P0' }, async ({ cartPage }) => {
    const { expected } = await applyPromo(cartPage);
    expect(await cartPage.grandTotal()).toBeCloseTo(expected.total, 2);
  });

  test('Id_021 applied promo code can be removed', { tag: '@P2' }, async ({ cartPage }) => {
    await applyPromo(cartPage);
    await cartPage.removePromo();
    await expect(cartPage.discountLines).toHaveCount(0);
  });

  test('Id_022 Apply button is replaced by an Applied status', { tag: '@P3' }, async ({ cartPage }) => {
    await applyPromo(cartPage);
    await expect(cartPage.appliedStatus).toBeVisible();
    if (await cartPage.applyButton.isVisible()) await expect(cartPage.applyButton).toBeDisabled();
  });

  test('Id_023 discount line shows code and percentage', { tag: '@P3' }, async ({ cartPage }) => {
    await applyPromo(cartPage);
    await expect(cartPage.discountWithPercentage).toBeVisible();
  });

  test('Id_024 discounted subtotal is displayed', { tag: '@P3' }, async ({ cartPage }) => {
    const { expected } = await applyPromo(cartPage);
    expect(await cartPage.discountedSubtotal()).toBeCloseTo(expected.taxable, 2);
  });

  test('Id_025 cart line shows a loaded product thumbnail', { tag: '@P3' }, async ({ product, cartPage }) => {
    const image = cartPage.thumbnailFor(product.name);
    await expect(image).toBeVisible();
    await expect.poll(() => image.evaluate((el) => (el.tagName === 'IMG' ? el.naturalWidth : 1))).toBeGreaterThan(0);
  });

  test('Id_026 promo input and Apply button are aligned', { tag: '@P3' }, async ({ cartPage }) => {
    const { input, button } = await cartPage.promoControlBoxes();
    expect(Math.abs(input.height - button.height)).toBeLessThanOrEqual(2);
    expect(Math.abs(input.y - button.y)).toBeLessThanOrEqual(2);
  });

  test('Id_027 discount scales with the order value', { tag: '@P1' }, async ({ product, productPage, cartPage }) => {
    await productPage.navigate(product.url);
    await productPage.addToCart(2);
    await cartPage.openFromHeader();
    const { subtotal } = await applyPromo(cartPage);
    expect(await cartPage.discount()).toBeCloseTo(round(subtotal * pricing.discountRate), 2);
  });
});
