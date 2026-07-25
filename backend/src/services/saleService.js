const saleModel = require('../models/saleModel');
const productModel = require('../models/productModel');
const settingsModel = require('../models/settingsModel');

const saleService = {
  list(params = {}) {
    return saleModel.findAll(params);
  },

  getById(id) {
    const sale = saleModel.findById(id);
    if (!sale) {
      const err = new Error('Venda não encontrada.');
      err.statusCode = 404;
      throw err;
    }
    sale.items = saleModel.getItems(sale.id);
    return sale;
  },

  getBySaleId(saleId) {
    const sale = saleModel.findBySaleId(saleId);
    if (!sale) {
      const err = new Error('Venda não encontrada.');
      err.statusCode = 404;
      throw err;
    }
    sale.items = saleModel.getItems(sale.id);
    return sale;
  },

  create(data) {
    const { items, user_id, payment_method, discount, client_name, client_phone, vehicle_id, notes } = data;

    if (!items || items.length === 0) {
      const err = new Error('Adicione pelo menos um item à venda.');
      err.statusCode = 400;
      throw err;
    }

    if (!payment_method) {
      const err = new Error('Forma de pagamento é obrigatória.');
      err.statusCode = 400;
      throw err;
    }


    let saleType = 'mixed';
    const hasProduct = items.some(i => i.item_type === 'product');
    const hasService = items.some(i => i.item_type === 'service');

    if (hasProduct && !hasService) saleType = 'product';
    else if (!hasProduct && hasService) saleType = 'service';


    let subtotal = 0;
    for (const item of items) {
      const qty = item.quantity || 1;
      let unitPrice = item.unit_price || 0;


      if (item.item_type === 'product' && item.product_id) {
        const product = productModel.findById(item.product_id);
        if (!product) {
          const err = new Error(`Produto ID ${item.product_id} não encontrado.`);
          err.statusCode = 404;
          throw err;
        }
        if (product.quantity < qty) {
          const err = new Error(`Estoque insuficiente para "${product.name}". Disponível: ${product.quantity}`);
          err.statusCode = 400;
          throw err;
        }
        if (!unitPrice) unitPrice = product.sale_price;

        productModel.updateStock(item.product_id, -qty);
      }


      if (item.item_type === 'service' && !unitPrice) {
        const svc = require('../models/serviceModel').findById(item.service_id);
        if (svc) unitPrice = svc.labor_cost;
      }

      const totalPrice = unitPrice * qty;
      item.unit_price = unitPrice;
      item.total_price = totalPrice;
      subtotal += totalPrice;
    }

    const total = subtotal - (discount || 0);

    const saleId = saleModel.getNextSaleId();

    const saleData = {
      sale_id: saleId,
      type: saleType,
      payment_method,
      payment_status: 'paid',
      subtotal,
      discount: discount || 0,
      total,
      user_id,
      vehicle_id: vehicle_id || null,
      client_name: client_name || null,
      client_phone: client_phone || null,
      notes: notes || null
    };

    const newSaleId = saleModel.create(saleData, items);
    return this.getById(newSaleId);
  },

  cancel(id) {
    const sale = this.getById(id);

    if (sale.payment_status === 'cancelled') {
      const err = new Error('Venda já está cancelada.');
      err.statusCode = 400;
      throw err;
    }


    for (const item of sale.items) {
      if (item.item_type === 'product' && item.product_id) {
        productModel.updateStock(item.product_id, item.quantity);
      }
    }

    saleModel.cancel(id);
    return { message: 'Venda cancelada com sucesso. Estoque restaurado.' };
  },

  getDashboard() {
    const todaySales = saleModel.getTodaySales();
    const totalFaturado = saleModel.getTodayTotal();
    const quantidadeVendas = saleModel.getTodayCount();


    const recentSales = saleModel.findAll({ limit: 10 });


    const lowStock = productModel.findLowStock();


    const settings = settingsModel.getAll();

    return {
      todaySales,
      totalFaturado,
      quantidadeVendas,
      recentSales,
      lowStock,
      workshopType: settings.workshop_type || 'car'
    };
  }
};

module.exports = saleService;