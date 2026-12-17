# Kettleworks test automation

Playwright automation for the Kettleworks UI, mobile, and API test cases. The
framework uses JavaScript and the Page Object Model.

## Setup

```bash
npm install
npx playwright install chromium
cp .env.example .env
```

Set the application URL and test-user credentials in `.env` before running
tests. Use `npm run discover` to check the configured routes and locators.

## Run tests

```bash
npm test                  # all configured projects
npm run test:ui           # desktop UI
npm run test:api          # API
npm run test:mobile       # mobile/responsive UI
npm run test:p0           # tests tagged @P0
```

## Test reports

Every test run writes:

| Report | Output |
|---|---|
| Playwright HTML | `playwright-report/` |
| JUnit XML | `test-results/junit.xml` |
| Allure raw results | `allure-results/` |

Generate and open the Allure HTML report after running tests:

```bash
npm run allure:generate   # creates/replaces allure-report/
npm run allure:open       # opens the generated report in a browser
```

The Allure CLI requires Java to be installed and available on `PATH`. The raw
results directory is recreated/updated by subsequent test runs; generate the
HTML report before cleaning or removing it.

To open the Playwright HTML report instead, use `npm run report`.

## Structure
```
.env / .env.example   URL, credentials, workers, retries, headless
playwright.config.js  projects: setup, ui, mobile, api
pages/                page objects (all locators and UI actions)
  components/         shared header
api/                  API objects (products, orders, reviews)
fixtures/             page-object and per-role API fixtures
test-data/            JSON: inputs, pricing, viewports, endpoints, payloads
tests/setup|ui|api    specs (assertions only)
utils/                env loader, money, data and assertion helpers
```

## Conventions
- Locators live only in `pages/`; inputs only in `test-data/`; secrets and URLs only in `.env`.
- Every test is named `Id_xxx ...` and tagged `@P0` to `@P3` where the report gives a priority.
- In CI, supply the `.env` values as environment variables (see the workflow).

## Important
The framework was built without browser access to the live app. API routes (`test-data/endpoints.json`), payloads
(`test-data/api-payloads.json`) and most locators are assumptions until confirmed with `npm run discover`.
A failure marked "Control" means configuration, not a product bug. Tests change data, so use a practice environment.
API auth is assumed to be cookie-based. Any password is accepted by the practice app.

## Traceability
| Test case | Spec |
|---|---|
| Id_001 | tests/ui/auth.spec.js |
| Id_002 | tests/api/orders-security.spec.js, tests/ui/auth.spec.js |
| Id_003 | tests/ui/inventory.spec.js |
| Id_004 | tests/ui/quantity.spec.js |
| Id_005 | tests/ui/quantity.spec.js |
| Id_006 | tests/ui/quantity.spec.js |
| Id_007 | tests/ui/quantity.spec.js |
| Id_008 | tests/ui/quantity.spec.js |
| Id_009 | tests/ui/quantity.spec.js |
| Id_010 | tests/ui/quantity.spec.js |
| Id_011 | tests/ui/cart.spec.js |
| Id_012 | tests/ui/quantity.spec.js |
| Id_013 | tests/ui/cart.spec.js |
| Id_014 | tests/ui/cart.spec.js |
| Id_015 | tests/ui/cart.spec.js |
| Id_016 | tests/ui/cart.spec.js |
| Id_017 | tests/ui/cart.spec.js |
| Id_018 | tests/ui/promo.spec.js |
| Id_019 | tests/ui/promo.spec.js |
| Id_020 | tests/ui/promo.spec.js |
| Id_021 | tests/ui/promo.spec.js |
| Id_022 | tests/ui/promo.spec.js |
| Id_023 | tests/ui/promo.spec.js |
| Id_024 | tests/ui/promo.spec.js |
| Id_025 | tests/ui/promo.spec.js |
| Id_026 | tests/ui/promo.spec.js |
| Id_027 | tests/ui/promo.spec.js |
| Id_028 | tests/ui/reviews.spec.js |
| Id_029 | tests/ui/reviews.spec.js |
| Id_030 | tests/ui/reviews.spec.js |
| Id_031 | tests/ui/reviews.spec.js |
| Id_032 | tests/ui/reviews.spec.js |
| Id_033 | tests/ui/reviews.spec.js |
| Id_034 | tests/ui/reviews.spec.js |
| Id_035 | tests/ui/responsive.spec.js |
| Id_036 | tests/ui/responsive.spec.js |
| Id_037 | tests/ui/search.spec.js |
| Id_038 | tests/ui/cart.spec.js |
| Id_039 | tests/ui/guide.spec.js |
| Id_040 | tests/ui/guide.spec.js |
| Id_041 | tests/ui/guide.spec.js |
| Id_043 | tests/api/orders-security.spec.js |
| Id_044 | tests/api/orders-security.spec.js |
| Id_045 | tests/api/admin-security.spec.js |
| Id_046 | tests/api/admin-security.spec.js |
| Id_047 | tests/api/admin-security.spec.js |
| Id_048 | tests/api/order-rules.spec.js |
| Id_049 | tests/api/order-rules.spec.js |
| Id_050 | tests/api/order-rules.spec.js |
| Id_051 | tests/api/orders-security.spec.js |
| Id_052 | tests/api/orders-security.spec.js |
| Id_053 | tests/ui/reviews.spec.js |
| Id_054 | tests/api/admin-security.spec.js |
| Id_055 | tests/api/order-rules.spec.js |
