const { BaseApi } = require('./BaseApi');

class ReviewApi extends BaseApi {
  create(productId, data) { return this.request.post(this.url('reviews', productId), { data }); }
}

module.exports = { ReviewApi };
