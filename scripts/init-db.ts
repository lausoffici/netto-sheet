import { neon } from '@neondatabase/serverless';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const sql = neon(process.env.DATABASE_URL!);

async function main() {
  console.log('Inicializando schema en Neon...');

  await sql`
    CREATE TABLE IF NOT EXISTS price_lists (
      id SERIAL PRIMARY KEY,
      filename TEXT NOT NULL,
      list_date TEXT NOT NULL,
      uploaded_at TIMESTAMPTZ DEFAULT NOW(),
      product_count INTEGER DEFAULT 0
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS categories (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      markup_percent FLOAT8 DEFAULT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS products (
      id SERIAL PRIMARY KEY,
      category_id INTEGER NOT NULL REFERENCES categories(id),
      name TEXT NOT NULL,
      list_price FLOAT8 NOT NULL,
      cash_price FLOAT8 NOT NULL,
      markup_percent FLOAT8 DEFAULT NULL,
      is_active BOOLEAN DEFAULT TRUE,
      last_seen_in INTEGER REFERENCES price_lists(id),
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(name, category_id)
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS price_history (
      id SERIAL PRIMARY KEY,
      product_id INTEGER NOT NULL REFERENCES products(id),
      price_list_id INTEGER NOT NULL REFERENCES price_lists(id),
      list_price FLOAT8 NOT NULL,
      cash_price FLOAT8 NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )
  `;

  await sql`
    INSERT INTO settings (key, value) VALUES ('default_markup', '30')
    ON CONFLICT (key) DO NOTHING
  `;

  console.log('Schema creado correctamente.');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
