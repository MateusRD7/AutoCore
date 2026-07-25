const productService = require('../services/productService');

const productController = {
  list(req, res, next) {
    try {
      const activeOnly = req.query.active !== 'false';
      const products = productService.list(activeOnly);
      res.json(products);
    } catch (err) {
      next(err);
    }
  },

  getById(req, res, next) {
    try {
      const product = productService.getById(Number(req.params.id));
      res.json(product);
    } catch (err) {
      next(err);
    }
  },

  create(req, res, next) {
    try {
      const product = productService.create(req.body);
      res.status(201).json(product);
    } catch (err) {
      next(err);
    }
  },

  update(req, res, next) {
    try {
      const product = productService.update(Number(req.params.id), req.body);
      res.json(product);
    } catch (err) {
      next(err);
    }
  },

  lowStock(req, res, next) {
    try {
      const products = productService.getLowStock();
      res.json(products);
    } catch (err) {
      next(err);
    }
  },

  delete(req, res, next) {
    try {
      const result = productService.delete(Number(req.params.id));
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
};

module.exports = productController;