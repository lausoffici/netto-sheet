import { NextRequest, NextResponse } from 'next/server';
import { parsePDF } from '@/lib/pdf-parser';
import { applyChanges } from '@/lib/diff';
import fs from 'fs';
import path from 'path';
import os from 'os';

export async function POST(req: NextRequest) {
  try {
    const { filename } = await req.json();

    if (!filename) {
      return NextResponse.json({ error: 'Falta el nombre del archivo' }, { status: 400 });
    }

    const filePath = path.join(os.tmpdir(), 'netto-uploads', filename);
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: 'Archivo no encontrado. Volvé a subir el PDF.' }, { status: 404 });
    }

    const buffer = fs.readFileSync(filePath);
    const parseResult = await parsePDF(buffer);

    const result = await applyChanges(parseResult.products, parseResult.date, filename);

    return NextResponse.json({
      success: true,
      price_list_id: result.priceListId,
      product_count: result.productCount,
    });
  } catch (error) {
    console.error('Confirm error:', error);
    return NextResponse.json(
      { error: 'Error al aplicar los cambios' },
      { status: 500 }
    );
  }
}
