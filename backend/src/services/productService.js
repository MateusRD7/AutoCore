const productModel = require('../models/productModel');

const productService = {
  list(activeOnly = true) {
    return productModel.findAll(activeOnly);
  },

  getById(id) {
    const product = productModel.findById(id);
    if (!product) {
      const err = new Error('Produto não encontrado.');
      err.statusCode = 404;
      throw err;
    }
    return product;
  },

  create(data) {
    if (!data.name || data.sale_price === undefined) {
      const err = new Error('Nome e preço de venda são obrigatórios.');
      err.statusCode = 400;
      throw err;
    }
    return productModel.create(data);
  },

  update(id, data) {
    this.getById(id);
    return productModel.update(id, data);
  },

  getLowStock() {
    return productModel.findLowStock();
  },

  delete(id) {
    this.getById(id);
    productModel.delete(id);
    return { message: 'Produto removido com sucesso.' };
  }
};

module.exports = productService;