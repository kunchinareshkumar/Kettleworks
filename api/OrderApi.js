const { BaseApi } = require('./BaseApi');
const payloads = require('../test-data/api-payloads.json');

const unwrap = (body) => body.order || body.data || body;

class OrderApi extends BaseApi {
  list() { return this.request.get(this.url('orders')); }
  get(id) { return this.request.get(this.url('order', id)); }
  create(data, headers) { return this.request.post(this.url('orders'), { data, headers }); }
  update(id, data) { return this.request.patch(this.url('order', id), { data }); }

  payload(productId, quantity = 1, { item = {}, order = {} } = {}) {
    return { items: [{ productId, quantity, ...item }], customer: payloads.customer, ...order };
  }

  async getAll() {
    const body = await this.expectJson(this.list(), 'list orders');
    return Array.isArray(body) ? body : body.orders || body.data;
  }

  async getById(id) {
    return unwrap(await this.expectJson(this.get(id), 'read order'));
  }

  async place(data) {
    return unwrap(await this.expectJson(this.create(data), 'place order'));
  }
}

module.exports = { OrderApi, unwrap };
