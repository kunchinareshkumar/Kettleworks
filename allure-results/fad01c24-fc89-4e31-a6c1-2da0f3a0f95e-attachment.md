# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: ui/quantity.spec.js >> Quantity and inventory validation >> Id_010 extremely large quantity is not added to the cart
- Location: tests/ui/quantity.spec.js:6:5

# Error details

```
Error: Control: a valid add must show in the cart

expect(received).toBe(expected) // Object.is equality

Expected: 1
Received: 0
```

# Page snapshot

```yaml
- generic [ref=f2e1]:
  - banner [ref=f2e2]:
    - generic [ref=f2e3]:
      - link "Kettleworks" [ref=f2e4] [cursor=pointer]:
        - /url: /
      - navigation [ref=f2e5]:
        - link "Shop" [ref=f2e6] [cursor=pointer]:
          - /url: /
        - link "Orders" [ref=f2e7] [cursor=pointer]:
          - /url: /orders
        - link "customer" [ref=f2e8] [cursor=pointer]:
          - /url: /account
        - button "Sign out" [ref=f2e9] [cursor=pointer]
        - link "Cart 1" [active] [ref=f2e10] [cursor=pointer]:
          - /url: ""
          - text: Cart
          - generic [ref=f2e11]: "1"
  - main [ref=f2e12]:
    - heading "Your cart" [level=1] [ref=f2e13]
    - table [ref=f2e14]:
      - rowgroup [ref=f2e15]:
        - row [ref=f2e16]:
          - columnheader "Item" [ref=f2e17]
          - columnheader "Quantity" [ref=f2e18]
          - columnheader "Line total" [ref=f2e19]
          - columnheader [ref=f2e20]
      - rowgroup [ref=f2e21]:
        - row [ref=f2e22]:
          - cell "Cast Iron Kadai, 24cm $2,450 each" [ref=f2e23]:
            - link "Cast Iron Kadai, 24cm" [ref=f2e24] [cursor=pointer]:
              - /url: /product/kw-101
            - generic [ref=f2e25]: $2,450 each
          - cell [ref=f2e26]:
            - textbox "Quantity for Cast Iron Kadai, 24cm" [ref=f2e27]: "1"
          - cell "$2,450" [ref=f2e28]
          - cell [ref=f2e29]:
            - button "Remove" [ref=f2e30] [cursor=pointer]
    - generic [ref=f2e31]:
      - generic [ref=f2e32]:
        - generic [ref=f2e33]: Promo code
        - textbox "Promo code" [ref=f2e34]:
          - /placeholder: SAVE10
      - button "Apply code" [ref=f2e35] [cursor=pointer]
    - generic [ref=f2e36]:
      - generic [ref=f2e37]:
        - generic [ref=f2e38]: Subtotal
        - generic [ref=f2e39]: $2,450
      - generic [ref=f2e40]:
        - generic [ref=f2e41]: GST at 18%
        - generic [ref=f2e42]: $441
      - generic [ref=f2e43]:
        - generic [ref=f2e44]: Delivery
        - generic [ref=f2e45]: Free
      - generic [ref=f2e46]:
        - generic [ref=f2e47]: Total
        - generic [ref=f2e48]: $2,891
    - generic [ref=f2e49]:
      - link "Keep shopping" [ref=f2e50] [cursor=pointer]:
        - /url: /
      - button "Go to checkout" [ref=f2e51] [cursor=pointer]
  - contentinfo [ref=f2e52]: Kettleworks is a practice environment. No orders are dispatched and no payment is taken.
  - alert [ref=f2e53]
  - status [ref=f2e54]: Added to cart sucessfully
```

# Test source

```ts
  1  | const { test: base, expect } = require('@playwright/test');
  2  | const env = require('../utils/env');
  3  | const quantity = require('../test-data/quantity.json');
  4  | const { LoginPage } = require('../pages/LoginPage');
  5  | const { HomePage } = require('../pages/HomePage');
  6  | const { ProductPage } = require('../pages/ProductPage');
  7  | const { CartPage } = require('../pages/CartPage');
  8  | const { OrdersPage } = require('../pages/OrdersPage');
  9  | 
  10 | const pageObject = (PageClass) => async ({ page }, use) => use(new PageClass(page));
  11 | 
  12 | const test = base.extend({
  13 |   loginPage: pageObject(LoginPage),
  14 |   homePage: pageObject(HomePage),
  15 |   productPage: pageObject(ProductPage),
  16 |   cartPage: pageObject(CartPage),
  17 |   ordersPage: pageObject(OrdersPage),
  18 | 
  19 |   /**
  20 |    * Opens an in-stock product with an empty cart. It first proves a valid add is
  21 |    * detected, otherwise "not in the cart" assertions could pass falsely.
  22 |    */
  23 |   product: async ({ homePage, productPage, cartPage }, use) => {
  24 |     await cartPage.clear();
  25 |     await homePage.open();
  26 |     const total = await homePage.productCount();
  27 |     let stock = 0;
  28 |     for (let i = 0; i < total && stock < quantity.minimumStockForTests; i++) {
  29 |       await homePage.openProductByIndex(i);
  30 |       stock = await productPage.stock();
  31 |     }
  32 |     expect(stock, 'No product with enough stock').toBeGreaterThanOrEqual(quantity.minimumStockForTests);
  33 |     const product = { name: await productPage.name(), stock, url: productPage.page.url() };
  34 | 
  35 |     await productPage.addToCart(1);
  36 |     await cartPage.openFromHeader();
> 37 |     expect(await cartPage.quantityOf(product.name), 'Control: a valid add must show in the cart').toBe(1);
     |                                                                                                   ^ Error: Control: a valid add must show in the cart
  38 |     await cartPage.clear();
  39 |     await productPage.navigate(product.url);
  40 |     await expect(productPage.addToCartButton).toBeVisible();
  41 |     await use(product);
  42 |   },
  43 | });
  44 | 
  45 | module.exports = { test, expect, env };
  46 | 
```