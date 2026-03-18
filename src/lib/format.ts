/**
 * Parse Argentine price format: "$ 47.326,00" or "$45.834" -> number
 */
export function parseArgentinePrice(text: string): number {
  const cleaned = text
    .replace(/\$/g, '')
    .replace(/\s/g, '')
    .replace(/\./g, '')    // remove thousand separators
    .replace(',', '.');     // decimal comma -> dot
  const num = parseFloat(cleaned);
  if (isNaN(num)) throw new Error(`Cannot parse price: "${text}"`);
  return num;
}

/**
 * Format number as Argentine currency
 */
export function formatARS(amount: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format percentage
 */
export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}
