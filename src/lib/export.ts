import * as XLSX from 'xlsx';
import { getDb, getDefaultMarkup, calculateSellPrice } from './db';
import { ProductWithCategory } from './types';

export function generateExcel(): Buffer {
  const db = getDb();
  const defaultMarkup = getDefaultMarkup();

  const products = db.prepare(`
    SELECT p.*, c.name as category_name, c.markup_percent as category_markup
    FROM products p
    JOIN categories c ON p.category_id = c.id
    WHERE p.is_active = 1
    ORDER BY c.name, p.name
  `).all() as ProductWithCategory[];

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

  // Set column widths
  ws['!cols'] = [
    { wch: 25 }, // Categoría
    { wch: 45 }, // Producto
    { wch: 15 }, // Precio Lista
    { wch: 15 }, // Precio Efectivo
    { wch: 12 }, // Markup %
    { wch: 15 }, // Precio Venta
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Precios');

  return Buffer.from(XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }));
}
