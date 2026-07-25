const db = require('../utils/dbHelper');
const path = require('path');
const fs = require('fs');

const reportService = {
  exportDatabase() {
    const dbPath = path.resolve(__dirname, '..', 'database', 'oficina.db');
    if (!fs.existsSync(dbPath)) {
      const err = new Error('Arquivo do banco não encontrado.');
      err.statusCode = 404;
      throw err;
    }
    return dbPath;
  },

  exportJSON() {
    const tables = ['users', 'products', 'services', 'vehicles', 'sales', 'sale_items', 'vehicle_movements', 'settings'];
    const data = {};

    for (const table of tables) {
      try {
        data[table] = db.query(`SELECT * FROM ${table}`);
      } catch {
        data[table] = [];
      }
    }

    return data;
  },

  getSaleReportData(saleId) {
    const saleService = require('./saleService');
    const sale = saleService.getById(saleId);

    const workshopName = require('../models/settingsModel').get('workshop_name') || 'Oficina Mecânica';
    const workshopType = require('../models/settingsModel').get('workshop_type') || 'car';
    const workshopLabel = workshopType === 'motorcycle' ? 'Motos' : 'Carros';

    return {
      workshopName,
      workshopLabel,
      sale
    };
  }
};

module.exports = reportService;