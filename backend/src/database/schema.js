const { getDatabase, saveDatabase } = require('./connection');

function initializeDatabase() {
  const db = getDatabase();
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'employee' CHECK(role IN ('admin', 'employee')),
      active INTEGER NOT NULL DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);


  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      category TEXT,
      brand TEXT,
      supplier TEXT,
      cost_price REAL NOT NULL DEFAULT 0,
      sale_price REAL NOT NULL DEFAULT 0,
      quantity INTEGER NOT NULL DEFAULT 0,
      min_stock INTEGER NOT NULL DEFAULT 5,
      active INTEGER NOT NULL DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);


  db.run(`
    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      estimated_hours REAL DEFAULT 0,
      labor_cost REAL NOT NULL DEFAULT 0,
      active INTEGER NOT NULL DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);


  db.run(`
    CREATE TABLE IF NOT EXISTS vehicles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      plate TEXT UNIQUE NOT NULL,
      model TEXT NOT NULL,
      brand TEXT NOT NULL,
      year INTEGER,
      color TEXT,
      owner_name TEXT NOT NULL,
      owner_phone TEXT,
      owner_email TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);


  db.run(`
    CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sale_id TEXT UNIQUE NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('product', 'service', 'mixed')),
      payment_method TEXT NOT NULL CHECK(payment_method IN ('pix', 'credit_card', 'debit_card', 'cash')),
      payment_status TEXT NOT NULL DEFAULT 'pending' CHECK(payment_status IN ('pending', 'paid', 'cancelled')),
      subtotal REAL NOT NULL DEFAULT 0,
      discount REAL NOT NULL DEFAULT 0,
      total REAL NOT NULL DEFAULT 0,
      user_id INTEGER NOT NULL,
      vehicle_id INTEGER,
      client_name TEXT,
      client_phone TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (vehicle_id) REFERENCES vehicles(id)
    );
  `);


  db.run(`
    CREATE TABLE IF NOT EXISTS sale_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sale_id INTEGER NOT NULL,
      item_type TEXT NOT NULL CHECK(item_type IN ('product', 'service')),
      product_id INTEGER,
      service_id INTEGER,
      description TEXT,
      quantity INTEGER NOT NULL DEFAULT 1,
      unit_price REAL NOT NULL,
      total_price REAL NOT NULL,
      FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id),
      FOREIGN KEY (service_id) REFERENCES services(id)
    );
  `);
  try { db.run("ALTER TABLE sale_items ADD COLUMN description TEXT"); } catch (e) {}


  db.run(`
    CREATE TABLE IF NOT EXISTS vehicle_movements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      vehicle_id INTEGER NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('entry', 'exit')),
      description TEXT,
      service_order TEXT,
      mileage INTEGER,
      user_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);


  db.run(`
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key TEXT UNIQUE NOT NULL,
      value TEXT NOT NULL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);


  db.run(`
    CREATE TABLE IF NOT EXISTS vehicle_services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      vehicle_id INTEGER NOT NULL,
      description TEXT NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      unit_price REAL NOT NULL DEFAULT 0,
      total_price REAL NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'completed', 'cancelled')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
    );
  `);


  try { db.run('CREATE INDEX IF NOT EXISTS idx_sales_sale_id ON sales(sale_id)'); } catch {}
  try { db.run('CREATE INDEX IF NOT EXISTS idx_sales_created_at ON sales(created_at)'); } catch {}
  try { db.run('CREATE INDEX IF NOT EXISTS idx_sales_user_id ON sales(user_id)'); } catch {}
  try { db.run('CREATE INDEX IF NOT EXISTS idx_sale_items_sale_id ON sale_items(sale_id)'); } catch {}
  try { db.run('CREATE INDEX IF NOT EXISTS idx_products_name ON products(name)'); } catch {}
  try { db.run('CREATE INDEX IF NOT EXISTS idx_vehicles_plate ON vehicles(plate)'); } catch {}
  try { db.run('CREATE INDEX IF NOT EXISTS idx_vehicle_movements_vehicle ON vehicle_movements(vehicle_id)'); } catch {}

  saveDatabase();
  console.log('[DB] Banco de dados inicializado com sucesso.');
}

module.exports = { initializeDatabase };