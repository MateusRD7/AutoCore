const db = require('../utils/dbHelper');

const vehicleServiceModel = {
  findAllByVehicle(vehicleId) {
    return db.query(
      'SELECT * FROM vehicle_services WHERE vehicle_id = ? ORDER BY created_at DESC',
      [vehicleId]
    );
  },

  findById(id) {
    return db.get('SELECT * FROM vehicle_services WHERE id = ?', [id]);
  },

  create({ vehicle_id, description, quantity, unit_price }) {
    const qty = quantity || 1;
    const price = unit_price || 0;
    const total = qty * price;
    const result = db.run(
      `INSERT INTO vehicle_services (vehicle_id, description, quantity, unit_price, total_price)
       VALUES (?, ?, ?, ?, ?)`,
      [vehicle_id, description, qty, price, total]
    );
    return this.findById(result.lastInsertRowid);
  },

  update(id, { description, quantity, unit_price }) {
    const fields = [];
    const values = [];

    if (description !== undefined) { fields.push('description = ?'); values.push(description); }
    if (quantity !== undefined) { fields.push('quantity = ?'); values.push(quantity); }
    if (unit_price !== undefined) { fields.push('unit_price = ?'); values.push(unit_price); }


    if (quantity !== undefined || unit_price !== undefined) {
      const current = this.findById(id);
      const qty = quantity !== undefined ? quantity : current.quantity;
      const price = unit_price !== undefined ? unit_price : current.unit_price;
      fields.push('total_price = ?');
      values.push(qty * price);
    }

    if (fields.length === 0) return this.findById(id);

    values.push(id);
    db.run(`UPDATE vehicle_services SET ${fields.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  },

  updateStatus(id, status) {
    db.run('UPDATE vehicle_services SET status = ? WHERE id = ?', [status, id]);
    return this.findById(id);
  },

  delete(id) {
    db.run('DELETE FROM vehicle_services WHERE id = ?', [id]);
  },

  getPendingByVehicle(vehicleId) {
    return db.query(
      'SELECT * FROM vehicle_services WHERE vehicle_id = ? AND status = \'pending\' ORDER BY created_at ASC',
      [vehicleId]
    );
  },

  completeAllByVehicle(vehicleId) {
    db.run(
      "UPDATE vehicle_services SET status = 'completed' WHERE vehicle_id = ? AND status = 'pending'",
      [vehicleId]
    );
  }
};

module.exports = vehicleServiceModel;
