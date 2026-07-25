const serviceModel = require('../models/serviceModel');

const serviceService = {
  list(activeOnly = true) {
    return serviceModel.findAll(activeOnly);
  },

  getById(id) {
    const service = serviceModel.findById(id);
    if (!service) {
      const err = new Error('Serviço não encontrado.');
      err.statusCode = 404;
      throw err;
    }
    return service;
  },

  create(data) {
    if (!data.name) {
      const err = new Error('Nome do serviço é obrigatório.');
      err.statusCode = 400;
      throw err;
    }
    return serviceModel.create(data);
  },

  update(id, data) {
    this.getById(id);
    return serviceModel.update(id, data);
  },

  delete(id) {
    this.getById(id);
    serviceModel.delete(id);
    return { message: 'Serviço removido com sucesso.' };
  }
};

module.exports = serviceService;