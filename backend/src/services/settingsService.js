const settingsModel = require('../models/settingsModel');

const settingsService = {
  getAll() {
    return settingsModel.getAll();
  },

  get(key) {
    return settingsModel.get(key);
  },

  update(settings) {
    settingsModel.setMultiple(settings);
    return this.getAll();
  }
};

module.exports = settingsService;