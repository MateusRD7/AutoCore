const db = require('../utils/dbHelper');

const vehicleModel = {
  findAll({ search } = {}) {
    let sql = 'SELECT * FROM vehicles WHERE 1=1';
    const params = [];

    if (search) {
      sql += ' AND (plate LIKE ? OR model LIKE ? OR owner_name LIKE ? OR owner_phone LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY created_at DESC';
    return db.query(sql, params);
  },

  findById(id) {
    return db.get('SELECT * FROM vehicles WHERE id = ?', [id]);
  },

  findByPlate(plate) {
    return db.get('SELECT * FROM vehicles WHERE plate = ?', [plate]);
  },

  create({ plate, model, brand, year, color, owner_name, owner_phone, owner_email, notes }) {
    const result = db.run(`
      INSERT INTO vehicles (plate, model, brand, year, color, owner_name, owner_phone, owner_email, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      plate.toUpperCase(), model, brand, year || null, color || null,
      owner_name, owner_phone || null, owner_email || null, notes || null
    ]);
    return this.findById(result.lastInsertRowid);
  },

  update(id, fields) {
    const allowed = ['plate', 'model', 'brand', 'year', 'color', 'owner_name', 'owner_phone', 'owner_email', 'notes'];
    const setFields = [];
    const values = [];

    for (const key of allowed) {
      if (fields[key] !== undefined) {
        setFields.push(`${key} = ?`);
        values.push(key === 'plate' ? fields[key].toUpperCase() : fields[key]);
      }
    }

    if (setFields.length === 0) return this.findById(id);
    setFields.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);

    db.run(`UPDATE vehicles SET ${setFields.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  },

  getMovements(vehicleId) {
    return db.query(`
      SELECT vm.*, u.name AS user_name
      FROM vehicle_movements vm
      JOIN users u ON vm.user_id = u.id
      WHERE vm.vehicle_id = ?
      ORDER BY vm.created_at DESC
    `, [vehicleId]);
  },

  addMovement({ vehicle_id, type, description, service_order, mileage, user_id }) {
    const result = db.run(`
      INSERT INTO vehicle_movements (vehicle_id, type, description, service_order, mileage, user_id)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [vehicle_id, type, description || null, service_order || null, mileage || null, user_id]);

    return db.get(`
      SELECT vm.*, u.name AS user_name
      FROM vehicle_movements vm
      JOIN users u ON vm.user_id = u.id
      WHERE vm.id = ?
    `, [result.lastInsertRowid]);
  },

  getVehicleHistory(vehicleId) {
    return db.query(`
      SELECT s.id, s.sale_id, s.total, s.created_at, s.type
      FROM sales s
      WHERE s.vehicle_id = ?
      ORDER BY s.created_at DESC
    `, [vehicleId]);
  },

  delete(id) {
    db.run('DELETE FROM vehicles WHERE id = ?', [id]);
  }
};

module.exports = vehicleModel;