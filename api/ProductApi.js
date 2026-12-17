const { BaseApi } = require('./BaseApi');
const payloads = require('../test-data/api-payloads.json');

class ProductApi extends BaseApi {
  update(id, fields) { return this.request.patch(this.url('product', id), { data: fields }); }
  remove(id) { return this.request.delete(this.url('product', id)); }
  create(data) { return this.request.post(this.url('products'), { data }); }

  newTempProduct() {
    return { ...payloads.tempProduct, name: `${payloads.tempProduct.name} ${Date.now()}` };
  }

  async getAll() {
    const body = await this.expectJson(this.request.get(this.url('products')), 'list products');
    return Array.isArray(body) ? body : body.products || body.data;
  }

  async createTemp() {
    const body = await this.expectJson(this.create(this.newTempProduct()), 'create temp product');
    return body.product || body.data || body;
  }
}

module.exports = { ProductApi };
