import * as XLSX from 'xlsx';
import { sql, getDefaultMarkup, calculateSellPrice } from './db';
import { ProductWithCategory } from './types';

export async function generateExcel(): Promise<Buffer> {
  const defaultMarkup = await getDefaultMarkup();

  const products = await sql`
    SELECT p.*, c.name as category_name, c.markup_percent as category_markup
    FROM products p
    JOIN categories c ON p.category_id = c.id
    WHERE p.is_active = true
    ORDER BY c.name, p.name
  ` as ProductWithCategory[];

  const rows = products.map(p => {
    const effectiveMarkup = p.markup_percent ?? p.category_markup ?? defaultMarkup;
    const sellPrice = calculateSellPrice(p.list_price, p.markup_percent, p.category_markup, defaultMarkup);
    return {
      'Categoría': p.category_name,
      'Producto': p.name,
      'Precio Lista': p.list_price,
      'Precio Efectivo': p.cash_price,
      'Markup %': effectiveMarkup,
      'Precio Venta': Math.round(sellPrice),
    };
  });

  const ws = XLSX.utils.json_to_sheet(rows);

  ws['!cols'] = [
    { wch: 25 },
    { wch: 45 },
    { wch: 15 },
    { wch: 15 },
    { wch: 12 },
    { wch: 15 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Precios');

  return Buffer.from(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }));
}
