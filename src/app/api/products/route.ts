import { NextRequest, NextResponse } from 'next/server';
import { sql, getDefaultMarkup, calculateSellPrice } from '@/lib/db';
import { ProductWithCategory } from '@/lib/types';

export async function GET(req: NextRequest) {
  try {
    const defaultMarkup = await getDefaultMarkup();
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';

    let products: ProductWithCategory[];

    if (search && category) {
      products = await sql`
        SELECT p.*, c.name as category_name, c.markup_percent as category_markup
        FROM products p
        JOIN categories c ON p.category_id = c.id
        WHERE p.is_active = true AND p.name ILIKE ${'%' + search + '%'} AND c.name = ${category}
        ORDER BY c.name, p.name
      ` as ProductWithCategory[];
    } else if (search) {
      products = await sql`
        SELECT p.*, c.name as category_name, c.markup_percent as category_markup
        FROM products p
        JOIN categories c ON p.category_id = c.id
        WHERE p.is_active = true AND p.name ILIKE ${'%' + search + '%'}
        ORDER BY c.name, p.name
      ` as ProductWithCategory[];
    } else if (category) {
      products = await sql`
        SELECT p.*, c.name as category_name, c.markup_percent as category_markup
        FROM products p
        JOIN categories c ON p.category_id = c.id
        WHERE p.is_active = true AND c.name = ${category}
        ORDER BY c.name, p.name
      ` as ProductWithCategory[];
    } else {
      products = await sql`
        SELECT p.*, c.name as category_name, c.markup_percent as category_markup
        FROM products p
        JOIN categories c ON p.category_id = c.id
        WHERE p.is_active = true
        ORDER BY c.name, p.name
      ` as ProductWithCategory[];
    }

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
