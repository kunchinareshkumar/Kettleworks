# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: ui/cart.spec.js >> Account isolation >> Id_038 cart does not leak between accounts
- Location: tests/ui/cart.spec.js:46:3

# Error details

```
Error: Control: user A has the item

expect(received).toBe(expected) // Object.is equality

Expected: 1
Received: 0
```

# Page snapshot

```yaml
- generic [ref=f4e1]:
  - banner [ref=f4e2]:
    - generic [ref=f4e3]:
      - link "Kettleworks" [ref=f4e4] [cursor=pointer]:
        - /url: /
      - navigation [ref=f4e5]:
        - link "Shop" [ref=f4e6] [cursor=pointer]:
          - /url: /
        - link "Orders" [ref=f4e7] [cursor=pointer]:
          - /url: /orders
        - link "customer" [ref=f4e8] [cursor=pointer]:
          - /url: /account
        - button "Sign out" [ref=f4e9] [cursor=pointer]
        - link "Cart 1" [active] [ref=f4e10] [cursor=pointer]:
          - /url: ""
          - text: Cart
          - generic [ref=f4e11]: "1"
  - main [ref=f4e12]:
    - heading "Your cart" [level=1] [ref=f4e13]
    - table [ref=f4e14]:
      - rowgroup [ref=f4e15]:
        - row [ref=f4e16]:
          - columnheader "Item" [ref=f4e17]
          - columnheader "Quantity" [ref=f4e18]
          - columnheader "Line total" [ref=f4e19]
          - columnheader [ref=f4e20]
      - rowgroup [ref=f4e21]:
        - row [ref=f4e22]:
          - cell "Cast Iron Kadai, 24cm $2,450 each" [ref=f4e23]:
            - link "Cast Iron Kadai, 24cm" [ref=f4e24] [cursor=pointer]:
              - /url: /product/kw-101
            - generic [ref=f4e25]: $2,450 each
          - cell [ref=f4e26]:
            - textbox "Quantity for Cast Iron Kadai, 24cm" [ref=f4e27]: "1"
          - cell "$2,450" [ref=f4e28]
          - cell [ref=f4e29]:
            - button "Remove" [ref=f4e30] [cursor=pointer]
    - generic [ref=f4e31]:
      - generic [ref=f4e32]:
        - generic [ref=f4e33]: Promo code
        - textbox "Promo code" [ref=f4e34]:
          - /placeholder: SAVE10
      - button "Apply code" [ref=f4e35] [cursor=pointer]
    - generic [ref=f4e36]:
      - generic [ref=f4e37]:
        - generic [ref=f4e38]: Subtotal
        - generic [ref=f4e39]: $2,450
      - generic [ref=f4e40]:
        - generic [ref=f4e41]: GST at 18%
        - generic [ref=f4e42]: $441
      - generic [ref=f4e43]:
        - generic [ref=f4e44]: Delivery
        - generic [ref=f4e45]: Free
      - generic [ref=f4e46]:
        - generic [ref=f4e47]: Total
        - generic [ref=f4e48]: $2,891
    - generic [ref=f4e49]:
      - link "Keep shopping" [ref=f4e50] [cursor=pointer]:
        - /url: /
      - button "Go to checkout" [ref=f4e51] [cursor=pointer]
  - contentinfo [ref=f4e52]: Kettleworks is a practice environment. No orders are dispatched and no payment is taken.
  - alert [ref=f4e53]
  - status [ref=f4e54]: Added to cart sucessfully
```

# Test source

```ts
  1  | const { test, expect, env } = require('../../fixtures');
  2  | 
  3  | test.describe('Cart', () => {
  4  |   test('Id_011 header count resets when all items are removed', async ({ product, productPage, cartPage }) => {
  5  |     await productPage.addToCart(2);
  6  |     await cartPage.openFromHeader();
  7  |     await cartPage.removeAllItems();
  8  |     await expect.poll(() => cartPage.header.cartCount()).toBe(0);
  9  |   });
  10 | 
  11 |   test('Id_013 double-click adds the item only once', { tag: '@P2' }, async ({ product, productPage, cartPage }) => {
  12 |     await productPage.enterQuantity('1');
  13 |     await productPage.doubleClickAddToCart();
  14 |     await cartPage.openFromHeader();
  15 |     expect(await cartPage.quantityOf(product.name)).toBe(1);
  16 |   });
  17 | 
  18 |   test('Id_014 cart holds the selected quantity', { tag: '@P1' }, async ({ product, productPage, cartPage }) => {
  19 |     await productPage.addToCart(3);
  20 |     await cartPage.openFromHeader();
  21 |     expect(await cartPage.quantityOf(product.name)).toBe(3);
  22 |   });
  23 | 
  24 |   test('Id_015 header counter updates without refresh', { tag: '@P2' }, async ({ product, productPage }) => {
  25 |     await productPage.addToCart(1);
  26 |     await expect.poll(() => productPage.header.cartCount()).toBe(1);
  27 |   });
  28 | 
  29 |   test('Id_016 cart persists after refresh', { tag: '@P1' }, async ({ product, productPage, cartPage }) => {
  30 |     await productPage.addToCart(1);
  31 |     await cartPage.openFromHeader();
  32 |     await cartPage.reload();
  33 |     expect(await cartPage.quantityOf(product.name)).toBe(1);
  34 |   });
  35 | 
  36 |   test('Id_017 quantity cannot be typed into on the cart page', async ({ product, productPage, cartPage }) => {
  37 |     await productPage.addToCart(2);
  38 |     await cartPage.openFromHeader();
  39 |     expect(await cartPage.isQuantityEditable(product.name)).toBe(false);
  40 |   });
  41 | });
  42 | 
  43 | test.describe('Account isolation', () => {
  44 |   test.use({ storageState: { cookies: [], origins: [] } });
  45 | 
  46 |   test('Id_038 cart does not leak between accounts', { tag: '@P1' }, async ({ loginPage, homePage, productPage, cartPage }) => {
  47 |     await loginPage.login(env.users.customer2);
  48 |     await cartPage.clear();
  49 |     await cartPage.header.signOut();
  50 | 
  51 |     await loginPage.login(env.users.customer);
  52 |     await cartPage.clear();
  53 |     await homePage.openProductByIndex(0);
  54 |     const name = await productPage.name();
  55 |     await productPage.addToCart(1);
  56 |     await cartPage.openFromHeader();
> 57 |     expect(await cartPage.quantityOf(name), 'Control: user A has the item').toBe(1);
     |                                                                             ^ Error: Control: user A has the item
  58 |     await cartPage.header.signOut();
  59 | 
  60 |     await loginPage.login(env.users.customer2);
  61 |     await cartPage.openFromHeader();
  62 |     expect(await cartPage.quantityOf(name)).toBe(0);
  63 |   });
  64 | });
  65 | 
```