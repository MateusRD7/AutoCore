const db = require('../utils/dbHelper');

const productModel = {
  findAll(activeOnly = true) {
    let sql = 'SELECT * FROM products';
    if (activeOnly) sql += ' WHERE active = 1';
    sql += ' ORDER BY name';
    return db.query(sql);
  },

  findById(id) {
    return db.get('SELECT * FROM products WHERE id = ?', [id]);
  },

  findLowStock() {
    return db.query(
      'SELECT * FROM products WHERE active = 1 AND quantity <= min_stock ORDER BY quantity ASC'
    );
  },

  create({ name, description, category, brand, supplier, cost_price, sale_price, quantity, min_stock }) {
    const result = db.run(`
      INSERT INTO products (name, description, category, brand, supplier, cost_price, sale_price, quantity, min_stock)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      name, description || null, category || null, brand || null,
      supplier || null, cost_price || 0, sale_price || 0,
      quantity || 0, min_stock || 5
    ]);
    return this.findById(result.lastInsertRowid);
  },

  update(id, fields) {
    const allowed = ['name', 'description', 'category', 'brand', 'supplier', 'cost_price', 'sale_price', 'quantity', 'min_stock', 'active'];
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

    db.run(`UPDATE products SET ${setFields.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  },

  updateStock(id, quantityChange) {
    db.run('UPDATE products SET quantity = quantity + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [quantityChange, id]);
  },

  delete(id) {
    db.run('DELETE FROM products WHERE id = ?', [id]);
  }
};

module.exports = productModel;