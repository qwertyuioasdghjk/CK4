const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'trading.db');
const db = new sqlite3.Database(dbPath);

// Initialize database tables
db.serialize(() => {
  // Users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('Admin', 'Trader', 'Viewer')),
      balance REAL DEFAULT 10000,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Cryptocurrencies table
  db.run(`
    CREATE TABLE IF NOT EXISTS cryptocurrencies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      symbol TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      change_24h REAL DEFAULT 0,
      market_cap REAL DEFAULT 0,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Transactions table
  db.run(`
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      crypto_id INTEGER NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('BUY', 'SELL')),
      amount REAL NOT NULL,
      price_per_unit REAL NOT NULL,
      total_cost REAL NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (crypto_id) REFERENCES cryptocurrencies(id)
    )
  `);

  // Portfolio table
  db.run(`
    CREATE TABLE IF NOT EXISTS portfolio (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      crypto_id INTEGER NOT NULL,
      quantity REAL NOT NULL,
      bought_at REAL NOT NULL,
      UNIQUE(user_id, crypto_id),
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (crypto_id) REFERENCES cryptocurrencies(id)
    )
  `);

  // Insert sample cryptocurrencies
  db.run(`
    INSERT OR IGNORE INTO cryptocurrencies (symbol, name, price, change_24h, market_cap)
    VALUES 
      ('BTC', 'Bitcoin', 45000, 2.5, 880000000000),
      ('ETH', 'Ethereum', 2500, 1.8, 300000000000),
      ('XRP', 'Ripple', 0.50, -1.2, 25000000000),
      ('ADA', 'Cardano', 0.75, 3.1, 26000000000)
  `);

  console.log('Database initialized successfully');
});

module.exports = db;
