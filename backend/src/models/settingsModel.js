const db = require('../utils/dbHelper');

const settingsModel = {
  getAll() {
    const rows = db.query('SELECT * FROM settings');
    const settings = {};
    for (const row of rows) {
      settings[row.key] = row.value;
    }
    return settings;
  },

  get(key) {
    const row = db.get('SELECT * FROM settings WHERE key = ?', [key]);
    return row ? row.value : null;
  },

  set(key, value) {
    const existing = this.get(key);
    if (existing !== null) {
      db.run('UPDATE settings SET value = ?, updated_at = CURRENT_TIMESTAMP WHERE key = ?', [value, key]);
    } else {
      db.run('INSERT INTO settings (key, value) VALUES (?, ?)', [key, value]);
    }
  },

  setMultiple(settings) {
    db.transaction(() => {
      for (const [key, value] of Object.entries(settings)) {
        this.set(key, value);
      }
    });
  }
};

module.exports = settingsModel;