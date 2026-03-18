import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

/** En la app de escritorio (Electron) apunta a AppData; en dev, carpeta data del proyecto */
function getDbDir(): string {
  if (process.env.NETTO_DATA_DIR) {
    return path.join(process.env.NETTO_DATA_DIR, 'data');
  }
  return path.join(process.cwd(), 'data');
}

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (db) return db;

  const dbDir = getDbDir();
  const dbPath = path.join(dbDir, 'netto.db');
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  initSchema(db);
  return db;
}

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS price_lists (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      filename TEXT NOT NULL,
      list_date TEXT NOT NULL,
      uploaded_at TEXT DEFAULT (datetime('now')),
      product_count INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      markup_percent REAL DEFAULT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL REFERENCES categories(id),
      name TEXT NOT NULL,
      list_price REAL NOT NULL,
      cash_price REAL NOT NULL,
      markup_percent REAL DEFAULT NULL,
      is_active INTEGER DEFAULT 1,
      last_seen_in INTEGER REFERENCES price_lists(id),
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      UNIQUE(name, category_id)
    );

    CREATE TABLE IF NOT EXISTS price_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL REFERENCES products(id),
      price_list_id INTEGER NOT NULL REFERENCES price_lists(id),
      list_price REAL NOT NULL,
      cash_price REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    INSERT OR IGNORE INTO settings (key, value) VALUES ('default_markup', '30');
  `);
}

export function getDefaultMarkup(): number {
  const row = getDb().prepare('SELECT value FROM settings WHERE key = ?').get('default_markup') as { value: string } | undefined;
  return row ? parseFloat(row.value) : 30;
}

export function calculateSellPrice(listPrice: number, productMarkup: number | null, categoryMarkup: number | null, defaultMarkup: number): number {
  const markup = productMarkup ?? categoryMarkup ?? defaultMarkup;
  return listPrice * (1 + markup / 100);
}
