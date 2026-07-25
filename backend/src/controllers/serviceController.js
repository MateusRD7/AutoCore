const serviceService = require('../services/serviceService');

const serviceController = {
  list(req, res, next) {
    try {
      const activeOnly = req.query.active !== 'false';
      const services = serviceService.list(activeOnly);
      res.json(services);
    } catch (err) {
      next(err);
    }
  },

  getById(req, res, next) {
    try {
      const service = serviceService.getById(Number(req.params.id));
      res.json(service);
    } catch (err) {
      next(err);
    }
  },

  create(req, res, next) {
    try {
      const service = serviceService.create(req.body);
      res.status(201).json(service);
    } catch (err) {
      next(err);
    }
  },

  update(req, res, next) {
    try {
      const service = serviceService.update(Number(req.params.id), req.body);
      res.json(service);
    } catch (err) {
      next(err);
    }
  },

  delete(req, res, next) {
    try {
      const result = serviceService.delete(Number(req.params.id));
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
};

module.exports = serviceController;