const vehicleModel = require('../models/vehicleModel');
const vehicleServiceModel = require('../models/vehicleServiceModel');
const saleService = require('./saleService');

const vehicleService = {
  list(params = {}) {
    return vehicleModel.findAll(params);
  },

  getById(id) {
    const vehicle = vehicleModel.findById(id);
    if (!vehicle) {
      const err = new Error('Veículo não encontrado.');
      err.statusCode = 404;
      throw err;
    }
    return vehicle;
  },

  create(data) {
    if (!data.plate || !data.model || !data.brand || !data.owner_name) {
      const err = new Error('Placa, modelo, marca e proprietário são obrigatórios.');
      err.statusCode = 400;
      throw err;
    }

    const existing = vehicleModel.findByPlate(data.plate.toUpperCase());
    if (existing) {
      const err = new Error('Placa já cadastrada.');
      err.statusCode = 409;
      throw err;
    }

    return vehicleModel.create(data);
  },

  update(id, data) {
    this.getById(id);
    if (data.plate) {
      data.plate = data.plate.toUpperCase();
      const existing = vehicleModel.findByPlate(data.plate);
      if (existing && existing.id !== id) {
        const err = new Error('Placa já cadastrada para outro veículo.');
        err.statusCode = 409;
        throw err;
      }
    }
    return vehicleModel.update(id, data);
  },

  getMovements(vehicleId) {
    this.getById(vehicleId);
    return vehicleModel.getMovements(vehicleId);
  },

  addMovement(vehicleId, data) {
    this.getById(vehicleId);
    if (!data.type) {
      const err = new Error('Tipo de movimentação é obrigatório (entry/exit).');
      err.statusCode = 400;
      throw err;
    }
    return vehicleModel.addMovement({ ...data, vehicle_id: vehicleId });
  },

  getHistory(vehicleId) {
    this.getById(vehicleId);
    return vehicleModel.getVehicleHistory(vehicleId);
  },

  delete(id) {
    this.getById(id);
    vehicleModel.delete(id);
    return { message: 'Veículo removido com sucesso.' };
  },



  getServices(vehicleId) {
    this.getById(vehicleId);
    return vehicleServiceModel.findAllByVehicle(vehicleId);
  },

  addService(vehicleId, data) {
    this.getById(vehicleId);
    if (!data.description) {
      const err = new Error('Descrição do serviço é obrigatória.');
      err.statusCode = 400;
      throw err;
    }
    return vehicleServiceModel.create({
      vehicle_id: vehicleId,
      description: data.description,
      quantity: data.quantity || 1,
      unit_price: data.unit_price || 0
    });
  },

  updateService(vehicleId, serviceId, data) {
    this.getById(vehicleId);
    const svc = vehicleServiceModel.findById(serviceId);
    if (!svc || svc.vehicle_id !== vehicleId) {
      const err = new Error('Serviço não encontrado para este veículo.');
      err.statusCode = 404;
      throw err;
    }
    return vehicleServiceModel.update(serviceId, data);
  },

  deleteService(vehicleId, serviceId) {
    this.getById(vehicleId);
    const svc = vehicleServiceModel.findById(serviceId);
    if (!svc || svc.vehicle_id !== vehicleId) {
      const err = new Error('Serviço não encontrado para este veículo.');
      err.statusCode = 404;
      throw err;
    }
    vehicleServiceModel.delete(serviceId);
    return { message: 'Serviço removido.' };
  },

  finalizeServices(vehicleId, userId, additionalData = {}) {
    this.getById(vehicleId);
    const pendingServices = vehicleServiceModel.getPendingByVehicle(vehicleId);

    if (pendingServices.length === 0) {
      const err = new Error('Nenhum serviço pendente para finalizar.');
      err.statusCode = 400;
      throw err;
    }


    const items = pendingServices.map(s => ({
      item_type: 'service',
      description: s.description,
      quantity: s.quantity,
      unit_price: s.unit_price,
      total_price: s.total_price
    }));


    const sale = saleService.create({
      items,
      payment_method: additionalData.payment_method || 'pix',
      discount: additionalData.discount || 0,
      client_name: additionalData.client_name || null,
      client_phone: additionalData.client_phone || null,
      vehicle_id: vehicleId,
      notes: additionalData.notes || 'Serviços de veículo',
      user_id: userId
    });


    vehicleServiceModel.completeAllByVehicle(vehicleId);

    return sale;
  }
};

module.exports = vehicleService;