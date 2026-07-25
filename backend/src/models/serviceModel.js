const db = require('../utils/dbHelper');

const serviceModel = {
  findAll(activeOnly = true) {
    let sql = 'SELECT * FROM services';
    if (activeOnly) sql += ' WHERE active = 1';
    sql += ' ORDER BY name';
    return db.query(sql);
  },

  findById(id) {
    return db.get('SELECT * FROM services WHERE id = ?', [id]);
  },

  create({ name, description, estimated_hours, labor_cost }) {
    const result = db.run(`
      INSERT INTO services (name, description, estimated_hours, labor_cost)
      VALUES (?, ?, ?, ?)
    `, [name, description || null, estimated_hours || 0, labor_cost || 0]);
    return this.findById(result.lastInsertRowid);
  },

  update(id, fields) {
    const allowed = ['name', 'description', 'estimated_hours', 'labor_cost', 'active'];
    const setFields = [];
    const values = [];

    for (const key of allowed) {
      if (fields[key] !== undefined) {
        setFields.push(`${key} = ?`);
        values.push(fields[key]);
      }
    }

    if (setFields.length === 0) return this.findById(id);
    setFields.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);

    db.run(`UPDATE services SET ${setFields.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  },

  delete(id) {
    db.run('DELETE FROM services WHERE id = ?', [id]);
  }
};

module.exports = serviceModel;