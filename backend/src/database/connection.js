const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const dbDir = path.resolve(__dirname);
const dbPath = process.env.DB_PATH || path.join(dbDir, 'oficina.db');

let db = null;

async function initDatabase() {
  if (db) return db;

  const SQL = await initSqlJs();


  if (fs.existsSync(dbPath)) {
    const buffer = fs.readFileSync(dbPath);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }


  db.run('PRAGMA foreign_keys = ON');

  return db;
}

function saveDatabase() {
  if (!db) return;
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(dbPath, buffer);
}

function getDatabase() {
  if (!db) {
    throw new Error('Banco não inicializado. Chame initDatabase() primeiro.');
  }
  return db;
}

function closeDatabase() {
  if (db) {
    saveDatabase();
    db.close();
    db = null;
  }
}


process.on('exit', closeDatabase);
process.on('SIGINT', () => { closeDatabase(); process.exit(0); });
process.on('SIGTERM', () => { closeDatabase(); process.exit(0); });

module.exports = { initDatabase, getDatabase, saveDatabase, dbPath };