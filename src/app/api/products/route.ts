import { NextRequest, NextResponse } from 'next/server';
import { getDb, getDefaultMarkup, calculateSellPrice } from '@/lib/db';
import { ProductWithCategory } from '@/lib/types';

export async function GET(req: NextRequest) {
  try {
    const db = getDb();
    const defaultMarkup = getDefaultMarkup();
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';

    let query = `
      SELECT p.*, c.name as category_name, c.markup_percent as category_markup
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE p.is_active = 1
    `;
    const params: string[] = [];

    if (search) {
      query += ' AND p.name LIKE ?';
      params.push(`%${search}%`);
    }
    if (category) {
      query += ' AND c.name = ?';
      params.push(category);
    }

    query += ' ORDER BY c.name, p.name';

    const products = db.prepare(query).all(...params) as ProductWithCategory[];

    const result = products.map(p => ({
      ...p,
      effective_markup: p.markup_percent ?? p.category_markup ?? defaultMarkup,
      sell_price: Math.round(
        calculateSellPrice(p.list_price, p.markup_percent, p.category_markup, defaultMarkup)
      ),
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error('Products error:', error);
    return NextResponse.json({ error: 'Error al obtener productos' }, { status: 500 });
  }
}
