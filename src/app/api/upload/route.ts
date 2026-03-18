import { NextRequest, NextResponse } from 'next/server';
import { parsePDF } from '@/lib/pdf-parser';
import { computeDiff } from '@/lib/diff';
import fs from 'fs';
import path from 'path';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file || !file.name.endsWith('.pdf')) {
      return NextResponse.json({ error: 'Se requiere un archivo PDF' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // Save PDF to uploads/
    const uploadsDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    const filename = `${Date.now()}-${file.name}`;
    fs.writeFileSync(path.join(uploadsDir, filename), buffer);

    // Parse PDF
    const parseResult = await parsePDF(buffer);

    if (parseResult.products.length === 0) {
      return NextResponse.json(
        { error: 'No se encontraron productos en el PDF' },
        { status: 400 }
      );
    }

    // Compute diff against current DB
    const diff = computeDiff(parseResult.products);

    return NextResponse.json({
      filename,
      date: parseResult.date,
      total_parsed: parseResult.products.length,
      diff: {
        new_products: diff.new_products,
        price_changed: diff.price_changed,
        unchanged: diff.unchanged,
        removed: diff.removed,
      },
    });
  } catch (error) {
    const err = error as Error;
    console.error('Upload error:', err?.message ?? error);
    console.error('Stack:', err?.stack);
    return NextResponse.json(
      { error: 'Error al procesar el PDF', detail: err?.message },
      { status: 500 }
    );
  }
}
