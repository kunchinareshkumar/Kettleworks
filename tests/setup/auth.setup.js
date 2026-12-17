const { test: setup, env } = require('../../fixtures');

for (const [role, user] of Object.entries(env.users)) {
  setup(`authenticate ${role}`, async ({ loginPage, page }) => {
    await loginPage.login(user);
    await page.context().storageState({ path: user.storageState });
  });
}
