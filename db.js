const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const dbPath = process.env.DB_PATH || path.join(__dirname, 'store.db');
fs.mkdirSync(path.dirname(path.resolve(dbPath)), { recursive: true });

const rawDb = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Failed to open SQLite database:', err.message);
  } else {
    console.log(`Connected to SQLite database at ${dbPath}`);
  }
});

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    rawDb.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    rawDb.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    rawDb.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

function exec(sql) {
  return new Promise((resolve, reject) => {
    rawDb.exec(sql, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}

async function initDb() {
  await exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      image TEXT NOT NULL,
      stock INTEGER NOT NULL DEFAULT 15
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      total REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'Confirmed',
      items_json TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);

  const row = await get('SELECT COUNT(*) as c FROM products');
  if (!row || row.c === 0) {
    const seedProducts = [
      ['Wireless Headphones', 2499, 'Over-ear Bluetooth 5.3 headphones with ANC and 30h battery life.', 'Electronics', '/images/headphones.jpg', 18],
      ['Mechanical Keyboard', 3999, 'Hot-swappable RGB tactile switch keyboard for coding and gaming.', 'Electronics', '/images/keyboard.jpg', 12],
      ['Minimalist Backpack', 1599, 'Water-resistant 20L laptop backpack with USB pass-through.', 'Accessories', '/images/backpack.jpg', 25],
      ['Ceramic Coffee Mug', 399, 'Matte finish 350ml insulated stoneware mug for daily brews.', 'Home', '/images/mug.jpg', 40],
      ['Smart Watch', 4999, 'AMOLED fitness tracking watch with heart-rate and SpO2 monitor.', 'Electronics', '/images/watch.jpg', 9],
      ['Cotton Hoodie', 1299, 'Heavyweight 380GSM unisex pullover hoodie, pre-shrunk.', 'Apparel', '/images/hoodie.jpg', 22],
      ['Desk Lamp', 1099, 'LED architect lamp with 3 color temperatures and dimmer.', 'Home', '/images/lamp.jpg', 16],
      ['Leather Wallet', 899, 'Slim RFID-blocking bifold wallet with 8 card slots.', 'Accessories', '/images/wallet.jpg', 30]
    ];

    for (const item of seedProducts) {
      await run(
        'INSERT INTO products (name, price, description, category, image, stock) VALUES (?, ?, ?, ?, ?, ?)',
        item
      );
    }
  }

  // Keep existing databases in sync with bundled product photography
  const photoByProduct = {
    'Wireless Headphones': '/images/headphones.jpg',
    'Mechanical Keyboard': '/images/keyboard.jpg',
    'Minimalist Backpack': '/images/backpack.jpg',
    'Ceramic Coffee Mug': '/images/mug.jpg',
    'Smart Watch': '/images/watch.jpg',
    'Cotton Hoodie': '/images/hoodie.jpg',
    'Desk Lamp': '/images/lamp.jpg',
    'Leather Wallet': '/images/wallet.jpg'
  };

  for (const [productName, imagePath] of Object.entries(photoByProduct)) {
    await run('UPDATE products SET image = ? WHERE name = ?', [imagePath, productName]);
  }
}

module.exports = { rawDb, run, get, all, exec, initDb };
