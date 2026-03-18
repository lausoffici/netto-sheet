import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { Category } from '@/lib/types';

export async function GET() {
  try {
    const categories = await sql`SELECT * FROM categories ORDER BY name` as Category[];
    return NextResponse.json(categories);
  } catch (error) {
    console.error('Categories error:', error);
    return NextResponse.json({ error: 'Error al obtener categorías' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { id, markup_percent } = await req.json();
    const value = markup_percent === null || markup_percent === '' ? null : Number(markup_percent);

    await sql`UPDATE categories SET markup_percent = ${value} WHERE id = ${Number(id)}`;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Category update error:', error);
    return NextResponse.json({ error: 'Error al actualizar categoría' }, { status: 500 });
  }
}
