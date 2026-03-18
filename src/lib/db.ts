import { neon, NeonQueryFunction } from '@neondatabase/serverless';

let _sql: NeonQueryFunction<false, false> | null = null;

export function getSql(): NeonQueryFunction<false, false> {
  if (!_sql) {
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL environment variable is not set');
    }
    _sql = neon(process.env.DATABASE_URL);
  }
  return _sql;
}

// Proxy that lazily initializes - used as tagged template literal
export const sql: NeonQueryFunction<false, false> = new Proxy(
  ((...args: Parameters<NeonQueryFunction<false, false>>) => getSql()(...args)) as NeonQueryFunction<false, false>,
  {
    get(_, prop) {
      return getSql()[prop as keyof NeonQueryFunction<false, false>];
    },
  }
);

export async function getDefaultMarkup(): Promise<number> {
  const rows = await sql`SELECT value FROM settings WHERE key = 'default_markup'`;
  return rows[0] ? parseFloat(rows[0].value as string) : 30;
}

export function calculateSellPrice(
  listPrice: number,
  productMarkup: number | null,
  categoryMarkup: number | null,
  defaultMarkup: number
): number {
  const markup = productMarkup ?? categoryMarkup ?? defaultMarkup;
  return listPrice * (1 + markup / 100);
}
