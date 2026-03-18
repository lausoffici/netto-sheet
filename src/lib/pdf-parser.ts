import type { ParsedProduct, ParseResult } from './types';

/**
 * Parse the pet shop distributor PDF into structured product data.
 *
 * The PDF has sections by brand/category with products listed as:
 * Product Name    $list_price    $cash_price
 *
 * Category headers are typically lines in uppercase without prices.
 */
export async function parsePDF(buffer: Buffer): Promise<ParseResult> {
  console.log('[pdf-parser] Iniciando parseo, buffer size:', buffer.length);
  const { default: pdfParse } = await import('pdf-parse/lib/pdf-parse.js');
  console.log('[pdf-parser] pdf-parse importado OK');
  const data = await pdfParse(buffer);
  console.log('[pdf-parser] Texto extraído, length:', data.text?.length, 'páginas:', data.numpages);
  const text: string = data.text;

  const lines = text.split('\n').map((l: string) => l.trim()).filter((l: string) => l.length > 0);

  // Extract date from header: "Lista actualizada al DD/MM/YYYY" or similar
  const date = extractDate(lines);

  const products: ParsedProduct[] = [];
  let currentCategory = '';
  const pendingPriceLines: { list_price: number; cash_price: number }[] = [];
  let pendingProduct: { name: string; list_price: number } | null = null;

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const nextLine = lines[index + 1] ?? '';

    if (isIgnorableLine(line)) continue;

    const categoryFromHeader = extractCategoryFromHeader(line);
    if (categoryFromHeader) {
      currentCategory = normalizeCategoryName(categoryFromHeader);
      pendingPriceLines.length = 0;
      pendingProduct = null;
      continue;
    }

    if (!extractPrices(line).length && !isPriceColumnHeader(line) && isPriceColumnHeader(nextLine)) {
      currentCategory = normalizeCategoryName(line);
      pendingPriceLines.length = 0;
      pendingProduct = null;
      continue;
    }

    const prices = extractPrices(line);
    const name = extractProductName(line);

    if (pendingProduct) {
      if (prices.length >= 1 && !name && currentCategory) {
        products.push({
          category: currentCategory,
          name: pendingProduct.name,
          list_price: pendingProduct.list_price,
          cash_price: prices[0],
        });
        pendingProduct = null;
        continue;
      }

      pendingProduct = null;
    }

    if (prices.length >= 2 && name) {
      if (currentCategory) {
        products.push({
          category: currentCategory,
          name: name.trim(),
          list_price: prices[prices.length - 2],
          cash_price: prices[prices.length - 1],
        });
      }
      continue;
    }

    if (prices.length === 1 && name) {
      pendingProduct = {
        name: name.trim(),
        list_price: prices[0],
      };
      continue;
    }

    if (prices.length >= 2 && !name) {
      pendingPriceLines.push({
        list_price: prices[prices.length - 2],
        cash_price: prices[prices.length - 1],
      });
      continue;
    }

    if (!prices.length && name && currentCategory && pendingPriceLines.length > 0) {
      const nextPrices = pendingPriceLines.shift();
      if (nextPrices) {
        products.push({
          category: currentCategory,
          name,
          list_price: nextPrices.list_price,
          cash_price: nextPrices.cash_price,
        });
      }
      continue;
    }

    if (isCategoryLine(line)) {
      currentCategory = normalizeCategoryName(line);
      pendingPriceLines.length = 0;
      pendingProduct = null;
    }
  }

  return { date, products };
}

function extractDate(lines: string[]): string {
  for (const line of lines.slice(0, 20)) { // Check first 20 lines
    // Match DD/MM/YYYY
    const match = line.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
    if (match) {
      const [, day, month, year] = match;
      return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    }
  }
  return new Date().toISOString().split('T')[0];
}

function isIgnorableLine(line: string): boolean {
  const lower = line.toLowerCase();
  return (
    lower.includes('lista actualizada') ||
    lower.includes('distribuidora') ||
    lower.includes('patas pets') ||
    lower.includes('lunes a viernes') ||
    lower === 'efectivo' ||
    /^hoja\d+$/i.test(line) ||
    /^\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4}$/.test(line) ||
    /^página\s+\d+/i.test(line) ||
    /^pag\s+\d+/i.test(line) ||
    /^--\s*\d+\s+of\s+\d+\s*--$/i.test(line)
  );
}

function isPriceColumnHeader(line: string): boolean {
  return /^(?:precio(?:\s+de)?\s+lista|p\.\s*lista|efectivo|precio efectivo|p\.\s*efectivo)$/i.test(line);
}

function extractPrices(line: string): number[] {
  const prices: number[] = [];
  const matches = line.match(/\$\s*[\d.,]+/g) ?? [];

  for (const token of matches) {
    const price = parseFlexiblePrice(token);
    if (price !== null) {
      prices.push(price);
    }
  }

  return prices;
}

function extractProductName(line: string): string {
  // Remove all price patterns from the line to get the product name
  let name = line
    .replace(/\$\s*[\d.,]+/g, ' ')
    .trim();

  // Clean up extra whitespace
  name = name.replace(/\s+/g, ' ').trim();

  // Remove trailing/leading special chars
  name = name.replace(/^[:\-\s]+|[:\-\s]+$/g, '').trim();

  if (!/[A-Za-zÁÉÍÓÚÑáéíóúñ]/.test(name)) {
    return '';
  }

  return name;
}

function isCategoryLine(line: string): boolean {
  if (line.length < 3 || line.length > 80) return false;

  const prices = extractPrices(line);
  if (prices.length > 0) return false;

  if (looksLikeProductName(line)) return false;

  const letters = line.replace(/[^a-záéíóúñA-ZÁÉÍÓÚÑ]/g, '');
  if (letters.length === 0) return false;

  const upperLetters = letters.replace(/[^A-ZÁÉÍÓÚÑ]/g, '');
  const upperRatio = upperLetters.length / letters.length;

  return upperRatio > 0.9;
}

function extractCategoryFromHeader(line: string): string | null {
  const match = line.match(/^(.*?)\s+(?:precio(?:\s+de)?\s+lista|p\.\s*lista)\b/i);
  if (!match) return null;

  const category = match[1]?.trim();
  if (!category || category.toLowerCase() === 'efectivo') return null;

  return category;
}

function parseFlexiblePrice(text: string): number | null {
  const raw = text.replace(/\$/g, '').replace(/\s/g, '');
  if (!raw) return null;

  const lastComma = raw.lastIndexOf(',');
  const lastDot = raw.lastIndexOf('.');
  const decimalSeparator =
    lastComma > -1 && lastDot > -1
      ? (lastComma > lastDot ? ',' : '.')
      : (lastComma > -1 && raw.length - lastComma - 1 <= 2 ? ',' : '')
        || (lastDot > -1 && raw.length - lastDot - 1 <= 2 ? '.' : '');

  let normalized = raw;
  if (decimalSeparator) {
    const thousandsSeparator = decimalSeparator === ',' ? '.' : ',';
    normalized = normalized.split(thousandsSeparator).join('');
    normalized = normalized.replace(decimalSeparator, '.');
  } else {
    normalized = normalized.replace(/[.,]/g, '');
  }

  if (!/^\d+(?:\.\d+)?$/.test(normalized)) {
    return null;
  }

  const parsed = parseFloat(normalized);
  if (Number.isNaN(parsed)) {
    return null;
  }

  return parsed;
}

function looksLikeProductName(line: string): boolean {
  return /\((?:[\d.,]+\s*)?(?:kg|g|gr|unid|u)\)/i.test(line)
    || /\b(?:kg|g|gr|unid|x\d+)\b/i.test(line)
    || /\d+x\d+/i.test(line);
}

function normalizeCategoryName(line: string): string {
  return line
    .replace(/\s+/g, ' ')
    .trim();
}
