const { mergeTests, expect } = require('@playwright/test');
const { test: pageTest } = require('./pages.fixture');
const { test: apiTest } = require('./api.fixture');
const env = require('../utils/env');

module.exports = { test: mergeTests(pageTest, apiTest), expect, env };
