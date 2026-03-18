import { sql, getDefaultMarkup, calculateSellPrice } from './db';
import { ParsedProduct, DiffResult, ProductWithCategory } from './types';

export async function computeDiff(parsedProducts: ParsedProduct[]): Promise<DiffResult> {
  const defaultMarkup = await getDefaultMarkup();

  const existingProducts = await sql`
    SELECT p.*, c.name as category_name, c.markup_percent as category_markup
    FROM products p
    JOIN categories c ON p.category_id = c.id
    WHERE p.is_active = true
  ` as ProductWithCategory[];

  const existingMap = new Map<string, ProductWithCategory>();
  for (const p of existingProducts) {
    const key = `${p.category_name}|${p.name}`.toLowerCase();
    p.effective_markup = p.markup_percent ?? p.category_markup ?? defaultMarkup;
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

  const removed = existingProducts.filter(p => {
    const key = `${p.category_name}|${p.name}`.toLowerCase();
    return !seenKeys.has(key);
  });

  return { new_products, price_changed, unchanged, removed };
}

export async function applyChanges(
  parsedProducts: ParsedProduct[],
  listDate: string,
  filename: string
): Promise<{ priceListId: number; productCount: number }> {
  // Create price list record
  const listRows = await sql`
    INSERT INTO price_lists (filename, list_date, product_count)
    VALUES (${filename}, ${listDate}, ${parsedProducts.length})
    RETURNING id
  `;
  const priceListId = listRows[0].id as number;

  for (const p of parsedProducts) {
    // Upsert category
    await sql`INSERT INTO categories (name) VALUES (${p.category}) ON CONFLICT (name) DO NOTHING`;
    const catRows = await sql`SELECT id FROM categories WHERE name = ${p.category}`;
    const catId = catRows[0].id as number;

    // Upsert product
    await sql`
      INSERT INTO products (category_id, name, list_price, cash_price, last_seen_in, updated_at)
      VALUES (${catId}, ${p.name}, ${p.list_price}, ${p.cash_price}, ${priceListId}, NOW())
      ON CONFLICT (name, category_id) DO UPDATE SET
        list_price = EXCLUDED.list_price,
        cash_price = EXCLUDED.cash_price,
        last_seen_in = EXCLUDED.last_seen_in,
        is_active = true,
        updated_at = NOW()
    `;

    const prodRows = await sql`SELECT id FROM products WHERE name = ${p.name} AND category_id = ${catId}`;
    const prodId = prodRows[0].id as number;

    await sql`
      INSERT INTO price_history (product_id, price_list_id, list_price, cash_price)
      VALUES (${prodId}, ${priceListId}, ${p.list_price}, ${p.cash_price})
    `;
  }

  // Mark products not in this list as inactive
  await sql`
    UPDATE products SET is_active = false, updated_at = NOW()
    WHERE last_seen_in != ${priceListId} AND is_active = true
  `;

  // Update product count
  await sql`UPDATE price_lists SET product_count = ${parsedProducts.length} WHERE id = ${priceListId}`;

  return { priceListId, productCount: parsedProducts.length };
}
