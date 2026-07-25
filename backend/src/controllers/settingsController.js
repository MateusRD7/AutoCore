const settingsService = require('../services/settingsService');

const settingsController = {
  getAll(req, res, next) {
    try {
      const settings = settingsService.getAll();
      res.json(settings);
    } catch (err) {
      next(err);
    }
  },

  update(req, res, next) {
    try {
      const settings = settingsService.update(req.body);
      res.json(settings);
    } catch (err) {
      next(err);
    }
  }
};

module.exports = settingsController;