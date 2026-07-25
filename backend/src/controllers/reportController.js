const reportService = require('../services/reportService');

const reportController = {
  exportDatabase(req, res, next) {
    try {
      const dbPath = reportService.exportDatabase();
      res.download(dbPath, `backup-oficina-${new Date().toISOString().split('T')[0]}.db`);
    } catch (err) {
      next(err);
    }
  },

  exportJSON(req, res, next) {
    try {
      const data = reportService.exportJSON();
      res.json(data);
    } catch (err) {
      next(err);
    }
  }
};

module.exports = reportController;