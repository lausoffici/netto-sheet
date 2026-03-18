import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { Category } from '@/lib/types';

export async function GET() {
  try {
    const db = getDb();
    const categories = db.prepare(
      'SELECT * FROM categories ORDER BY name'
    ).all() as Category[];
    return NextResponse.json(categories);
  } catch (error) {
    console.error('Categories error:', error);
    return NextResponse.json({ error: 'Error al obtener categorías' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { id, markup_percent } = await req.json();
    const db = getDb();

    db.prepare(
      "UPDATE categories SET markup_percent = ? WHERE id = ?"
    ).run(markup_percent === null || markup_percent === '' ? null : Number(markup_percent), Number(id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Category update error:', error);
    return NextResponse.json({ error: 'Error al actualizar categoría' }, { status: 500 });
  }
}
