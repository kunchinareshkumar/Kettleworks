const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env'), quiet: true });

function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}. Copy .env.example to .env.`);
  return value;
}

const user = (role, prefix) => ({
  email: required(`${prefix}_EMAIL`),
  password: required(`${prefix}_PASSWORD`),
  storageState: path.resolve(__dirname, '..', '.auth', `${role}.json`),
});

module.exports = {
  baseURL: required('BASE_URL'),
  workers: Number(process.env.WORKERS || 1),
  retries: Number(process.env.RETRIES || 0),
  headless: process.env.HEADLESS !== 'false',
  users: {
    admin: user('admin', 'ADMIN'),
    customer: user('customer', 'CUSTOMER'),
    customer2: user('customer2', 'SECOND_CUSTOMER'),
  },
};
