const saleService = require('../services/saleService');

const saleController = {
  list(req, res, next) {
    try {
      const { limit, offset, startDate, endDate, search } = req.query;
      const sales = saleService.list({ limit, offset, startDate, endDate, search });
      res.json(sales);
    } catch (err) {
      next(err);
    }
  },

  getById(req, res, next) {
    try {
      const sale = saleService.getById(Number(req.params.id));
      res.json(sale);
    } catch (err) {
      next(err);
    }
  },

  getBySaleId(req, res, next) {
    try {
      const sale = saleService.getBySaleId(req.params.saleId);
      res.json(sale);
    } catch (err) {
      next(err);
    }
  },

  create(req, res, next) {
    try {
      const sale = saleService.create({
        ...req.body,
        user_id: req.user.id
      });
      res.status(201).json(sale);
    } catch (err) {
      next(err);
    }
  },

  cancel(req, res, next) {
    try {
      const result = saleService.cancel(Number(req.params.id));
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  dashboard(req, res, next) {
    try {
      const data = saleService.getDashboard();
      res.json(data);
    } catch (err) {
      next(err);
    }
  }
};

module.exports = saleController;