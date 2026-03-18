import { NextResponse } from 'next/server';
import { generateExcel } from '@/lib/export';

export async function GET() {
  try {
    const buffer = await generateExcel();
    const date = new Date().toISOString().split('T')[0];

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="precios-${date}.xlsx"`,
      },
    });
  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json({ error: 'Error al exportar' }, { status: 500 });
  }
}
