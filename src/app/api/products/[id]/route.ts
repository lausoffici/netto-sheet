import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { markup_percent } = await req.json();
    const db = getDb();

    db.prepare(
      "UPDATE products SET markup_percent = ?, updated_at = datetime('now') WHERE id = ?"
    ).run(markup_percent === null || markup_percent === '' ? null : Number(markup_percent), Number(id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Product update error:', error);
    return NextResponse.json({ error: 'Error al actualizar producto' }, { status: 500 });
  }
}
