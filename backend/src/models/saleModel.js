const db = require('../utils/dbHelper');

const saleModel = {
  findAll({ limit, offset, startDate, endDate, search } = {}) {
    let sql = `
      SELECT s.*, u.name AS user_name
      FROM sales s
      JOIN users u ON s.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (startDate) {
      sql += ' AND s.created_at >= ?';
      params.push(startDate);
    }
    if (endDate) {
      sql += ' AND s.created_at <= ?';
      params.push(endDate + ' 23:59:59');
    }
    if (search) {
      sql += ' AND (s.sale_id LIKE ? OR s.client_name LIKE ? OR s.client_phone LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY s.created_at DESC';

    if (limit) {
      sql += ' LIMIT ?';
      params.push(parseInt(limit));
    }
    if (offset) {
      sql += ' OFFSET ?';
      params.push(parseInt(offset));
    }

    return db.query(sql, params);
  },

  findById(id) {
    return db.get(`
      SELECT s.*, u.name AS user_name
      FROM sales s
      JOIN users u ON s.user_id = u.id
      WHERE s.id = ?
    `, [id]);
  },

  findBySaleId(saleId) {
    return db.get(`
      SELECT s.*, u.name AS user_name
      FROM sales s
      JOIN users u ON s.user_id = u.id
      WHERE s.sale_id = ?
    `, [saleId]);
  },

  getItems(saleId) {
    return db.query(`
      SELECT si.*,
        p.name AS product_name,
        sv.name AS service_name,
        COALESCE(si.description, sv.name, p.name, 'Item') AS item_name
      FROM sale_items si
      LEFT JOIN products p ON si.product_id = p.id
      LEFT JOIN services sv ON si.service_id = sv.id
      WHERE si.sale_id = ?
    `, [saleId]);
  },

  getTodaySales() {
    return db.query(`
      SELECT * FROM sales
      WHERE date(created_at) = date('now', 'localtime')
      AND payment_status = 'paid'
      ORDER BY created_at DESC
    `);
  },

  getTodayTotal() {
    const row = db.get(`
      SELECT COALESCE(SUM(total), 0) AS total
      FROM sales
      WHERE date(created_at) = date('now', 'localtime')
      AND payment_status = 'paid'
    `);
    return row ? row.total : 0;
  },

  getTodayCount() {
    const row = db.get(`
      SELECT COUNT(*) AS count
      FROM sales
      WHERE date(created_at) = date('now', 'localtime')
      AND payment_status = 'paid'
    `);
    return row ? row.count : 0;
  },

  getNextSaleId() {
    const row = db.get("SELECT COUNT(*) AS total FROM sales");
    const nextNum = (row ? row.total : 0) + 1;
    return `VENDA-${String(nextNum).padStart(4, '0')}`;
  },

  create(saleData, items) {
    return db.transaction(() => {

      const result = db.run(`
        INSERT INTO sales (sale_id, type, payment_method, payment_status, subtotal, discount, total,
          user_id, vehicle_id, client_name, client_phone, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        saleData.sale_id, saleData.type, saleData.payment_method,
        saleData.payment_status || 'paid', saleData.subtotal, saleData.discount || 0,
        saleData.total, saleData.user_id, saleData.vehicle_id || null,
        saleData.client_name || null, saleData.client_phone || null, saleData.notes || null
      ]);

      const saleId = result.lastInsertRowid;


      for (const item of items) {
        db.run(`
          INSERT INTO sale_items (sale_id, item_type, product_id, service_id, description, quantity, unit_price, total_price)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          saleId, item.item_type, item.product_id || null,
          item.service_id || null, item.description || null,
          item.quantity || 1, item.unit_price, item.total_price
        ]);
      }

      return saleId;
    });
  },

  cancel(saleId) {
    db.run("UPDATE sales SET payment_status = 'cancelled' WHERE id = ?", [saleId]);
  }
};

module.exports = saleModel;