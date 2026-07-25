const { getDatabase, saveDatabase } = require('../database/connection');

let transactionDepth = 0;

const dbHelper = {
  query(sql, params = []) {
    const db = getDatabase();
    const stmt = db.prepare(sql);
    if (params.length > 0) stmt.bind(params);

    const results = [];
    while (stmt.step()) {
      results.push(stmt.getAsObject());
    }
    stmt.free();
    return results;
  },

  get(sql, params = []) {
    const results = this.query(sql, params);
    return results.length > 0 ? results[0] : null;
  },

  run(sql, params = []) {
    const db = getDatabase();
    db.run(sql, params);


    if (transactionDepth === 0) {
      saveDatabase();
    }

    return {
      changes: db.getRowsModified(),
      lastInsertRowid: this.getLastInsertId()
    };
  },

  getLastInsertId() {
    const result = this.get('SELECT last_insert_rowid() as id');
    return result ? result.id : null;
  },

  transaction(callback) {
    const db = getDatabase();
    transactionDepth++;
    db.run('BEGIN TRANSACTION');
    try {
      const result = callback();
      db.run('COMMIT');
      transactionDepth--;
      saveDatabase();
      return result;
    } catch (err) {
      db.run('ROLLBACK');
      transactionDepth--;
      throw err;
    }
  }
};

module.exports = dbHelper;