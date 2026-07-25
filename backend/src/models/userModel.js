const db = require('../utils/dbHelper');

const userModel = {
  findAll() {
    return db.query('SELECT id, name, email, role, active, created_at FROM users ORDER BY name');
  },

  findById(id) {
    return db.get('SELECT id, name, email, role, active, created_at FROM users WHERE id = ?', [id]);
  },

  findByEmail(email) {
    return db.get('SELECT * FROM users WHERE email = ?', [email]);
  },

  create({ name, email, password, role }) {
    const result = db.run(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, password, role || 'employee']
    );
    return this.findById(result.lastInsertRowid);
  },

  update(id, { name, email, role, active }) {
    const fields = [];
    const values = [];

    if (name !== undefined) { fields.push('name = ?'); values.push(name); }
    if (email !== undefined) { fields.push('email = ?'); values.push(email); }
    if (role !== undefined) { fields.push('role = ?'); values.push(role); }
    if (active !== undefined) { fields.push('active = ?'); values.push(active); }

    if (fields.length === 0) return this.findById(id);

    fields.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);

    db.run(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  },

  updatePassword(id, hashedPassword) {
    db.run("UPDATE users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?", [hashedPassword, id]);
  },

  delete(id) {
    db.run('DELETE FROM users WHERE id = ?', [id]);
  }
};

module.exports = userModel;