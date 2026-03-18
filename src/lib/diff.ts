import { getDb, getDefaultMarkup, calculateSellPrice } from './db';
import { ParsedProduct, DiffResult, ProductWithCategory } from './types';

export function computeDiff(parsedProducts: ParsedProduct[]): DiffResult {
  const db = getDb();
  const defaultMarkup = getDefaultMarkup();

  const existingProducts = db.prepare(`
    SELECT p.*, c.name as category_name, c.markup_percent as category_markup
    FROM products p
    JOIN categories c ON p.category_id = c.id
    WHERE p.is_active = 1
  `).all() as (ProductWithCategory)[];

  // Build lookup map: "category|name" -> product
  const existingMap = new Map<string, ProductWithCategory>();
  for (const p of existingProducts) {
    const key = `${p.category_name}|${p.name}`.toLowerCase();
    p.effective_markup = (p.markup_percent ?? p.category_markup ?? defaultMarkup);
    p.sell_price = calculateSellPrice(p.list_price, p.markup_percent, p.category_markup, defaultMarkup);
    existingMap.set(key, p);
  }

  const new_products: ParsedProduct[] = [];
  const price_changed: DiffResult['price_changed'] = [];
  let unchanged = 0;
  const seenKeys = new Set<string>();

  for (const parsed of parsedProducts) {
    const key = `${parsed.category}|${parsed.name}`.toLowerCase();
    seenKeys.add(key);

    const existing = existingMap.get(key);
    if (!existing) {
      new_products.push(parsed);
    } else if (
      Math.abs(existing.list_price - parsed.list_price) > 0.01 ||
      Math.abs(existing.cash_price - parsed.cash_price) > 0.01
    ) {
      price_changed.push({
        product: existing,
        new_list_price: parsed.list_price,
        new_cash_price: parsed.cash_price,
      });
    } else {
      unchanged++;
    }
  }

  // Products in DB but not in PDF
  const removed = existingProducts.filter(p => {
    const key = `${p.category_name}|${p.name}`.toLowerCase();
    return !seenKeys.has(key);
  });

  return { new_products, price_changed, unchanged, removed };
}

export function applyChanges(
  parsedProducts: ParsedProduct[],
  listDate: string,
  filename: string
): { priceListId: number; productCount: number } {
  const db = getDb();

  const result = db.transaction(() => {
    // Create price list record
    const insertList = db.prepare(
      'INSERT INTO price_lists (filename, list_date, product_count) VALUES (?, ?, ?)'
    );
    const listResult = insertList.run(filename, listDate, parsedProducts.length);
    const priceListId = listResult.lastInsertRowid as number;

    // Ensure categories exist
    const insertCategory = db.prepare(
      'INSERT OR IGNORE INTO categories (name) VALUES (?)'
    );
    const getCategory = db.prepare(
      'SELECT id FROM categories WHERE name = ?'
    );

    // Upsert products
    const upsertProduct = db.prepare(`
      INSERT INTO products (category_id, name, list_price, cash_price, last_seen_in, updated_at)
      VALUES (?, ?, ?, ?, ?, datetime('now'))
      ON CONFLICT(name, category_id) DO UPDATE SET
        list_price = excluded.list_price,
        cash_price = excluded.cash_price,
        last_seen_in = excluded.last_seen_in,
        is_active = 1,
        updated_at = datetime('now')
    `);

    const insertHistory = db.prepare(`
      INSERT INTO price_history (product_id, price_list_id, list_price, cash_price)
      VALUES (?, ?, ?, ?)
    `);

    const getProduct = db.prepare(`
      SELECT id FROM products WHERE name = ? AND category_id = ?
    `);

    for (const p of parsedProducts) {
      insertCategory.run(p.category);
      const cat = getCategory.get(p.category) as { id: number };

      upsertProduct.run(cat.id, p.name, p.list_price, p.cash_price, priceListId);

      const prod = getProduct.get(p.name, cat.id) as { id: number };
      insertHistory.run(prod.id, priceListId, p.list_price, p.cash_price);
    }

    // Mark products not in this list as inactive
    db.prepare(`
      UPDATE products SET is_active = 0, updated_at = datetime('now')
      WHERE last_seen_in != ? AND is_active = 1
    `).run(priceListId);

    // Update product count
    db.prepare('UPDATE price_lists SET product_count = ? WHERE id = ?')
      .run(parsedProducts.length, priceListId);

    return { priceListId, productCount: parsedProducts.length };
  })();

  return result;
}
