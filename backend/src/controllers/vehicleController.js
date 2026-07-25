const vehicleService = require('../services/vehicleService');

const vehicleController = {
  list(req, res, next) {
    try {
      const vehicles = vehicleService.list({ search: req.query.search });
      res.json(vehicles);
    } catch (err) {
      next(err);
    }
  },

  getById(req, res, next) {
    try {
      const vehicle = vehicleService.getById(Number(req.params.id));
      res.json(vehicle);
    } catch (err) {
      next(err);
    }
  },

  create(req, res, next) {
    try {
      const vehicle = vehicleService.create(req.body);
      res.status(201).json(vehicle);
    } catch (err) {
      next(err);
    }
  },

  update(req, res, next) {
    try {
      const vehicle = vehicleService.update(Number(req.params.id), req.body);
      res.json(vehicle);
    } catch (err) {
      next(err);
    }
  },

  getMovements(req, res, next) {
    try {
      const movements = vehicleService.getMovements(Number(req.params.id));
      res.json(movements);
    } catch (err) {
      next(err);
    }
  },

  addMovement(req, res, next) {
    try {
      const movement = vehicleService.addMovement(Number(req.params.id), {
        ...req.body,
        user_id: req.user.id
      });
      res.status(201).json(movement);
    } catch (err) {
      next(err);
    }
  },

  getHistory(req, res, next) {
    try {
      const history = vehicleService.getHistory(Number(req.params.id));
      res.json(history);
    } catch (err) {
      next(err);
    }
  },

  delete(req, res, next) {
    try {
      const result = vehicleService.delete(Number(req.params.id));
      res.json(result);
    } catch (err) {
      next(err);
    }
  },



  listServices(req, res, next) {
    try {
      const services = vehicleService.getServices(Number(req.params.id));
      res.json(services);
    } catch (err) {
      next(err);
    }
  },

  addService(req, res, next) {
    try {
      const svc = vehicleService.addService(Number(req.params.id), req.body);
      res.status(201).json(svc);
    } catch (err) {
      next(err);
    }
  },

  updateService(req, res, next) {
    try {
      const svc = vehicleService.updateService(
        Number(req.params.id),
        Number(req.params.serviceId),
        req.body
      );
      res.json(svc);
    } catch (err) {
      next(err);
    }
  },

  deleteService(req, res, next) {
    try {
      const result = vehicleService.deleteService(
        Number(req.params.id),
        Number(req.params.serviceId)
      );
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  finalizeServices(req, res, next) {
    try {
      const sale = vehicleService.finalizeServices(
        Number(req.params.id),
        req.user.id,
        req.body
      );
      res.status(201).json(sale);
    } catch (err) {
      next(err);
    }
  }
};

module.exports = vehicleController;