'use client';

import { DiffResult } from '@/lib/types';
import { formatARS } from '@/lib/format';

interface DiffReviewProps {
  diff: DiffResult;
  totalParsed: number;
  onConfirm: () => void;
  onCancel: () => void;
  loading: boolean;
}

export default function DiffReview({ diff, totalParsed, onConfirm, onCancel, loading }: DiffReviewProps) {
  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-4 gap-4">
        <SummaryCard label="Nuevos" count={diff.new_products.length} color="green" />
        <SummaryCard label="Precio cambiado" count={diff.price_changed.length} color="yellow" />
        <SummaryCard label="Sin cambios" count={diff.unchanged} color="gray" />
        <SummaryCard label="Eliminados" count={diff.removed.length} color="red" />
      </div>

      <p className="text-sm text-gray-500">
        Total de productos parseados: {totalParsed}
      </p>

      {/* New products */}
      {diff.new_products.length > 0 && (
        <Section title="Productos nuevos" color="green">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2 px-3">Categoría</th>
                <th className="text-left py-2 px-3">Producto</th>
                <th className="text-right py-2 px-3">Precio Lista</th>
                <th className="text-right py-2 px-3">Precio Efectivo</th>
              </tr>
            </thead>
            <tbody>
              {diff.new_products.map((p, i) => (
                <tr key={i} className="border-b border-green-100 bg-green-50/50">
                  <td className="py-2 px-3 text-gray-500">{p.category}</td>
                  <td className="py-2 px-3">{p.name}</td>
                  <td className="py-2 px-3 text-right">{formatARS(p.list_price)}</td>
                  <td className="py-2 px-3 text-right">{formatARS(p.cash_price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>
      )}

      {/* Price changes */}
      {diff.price_changed.length > 0 && (
        <Section title="Precios modificados" color="yellow">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2 px-3">Producto</th>
                <th className="text-right py-2 px-3">Lista anterior</th>
                <th className="text-right py-2 px-3">Lista nuevo</th>
                <th className="text-right py-2 px-3">Efectivo anterior</th>
                <th className="text-right py-2 px-3">Efectivo nuevo</th>
              </tr>
            </thead>
            <tbody>
              {diff.price_changed.map((item, i) => (
                <tr key={i} className="border-b border-yellow-100 bg-yellow-50/50">
                  <td className="py-2 px-3">{item.product.name}</td>
                  <td className="py-2 px-3 text-right text-gray-400 line-through">
                    {formatARS(item.product.list_price)}
                  </td>
                  <td className="py-2 px-3 text-right font-medium">
                    {formatARS(item.new_list_price)}
                  </td>
                  <td className="py-2 px-3 text-right text-gray-400 line-through">
                    {formatARS(item.product.cash_price)}
                  </td>
                  <td className="py-2 px-3 text-right font-medium">
                    {formatARS(item.new_cash_price)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>
      )}

      {/* Removed */}
      {diff.removed.length > 0 && (
        <Section title="Productos eliminados" color="red">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2 px-3">Producto</th>
                <th className="text-right py-2 px-3">Último precio lista</th>
              </tr>
            </thead>
            <tbody>
              {diff.removed.map((p, i) => (
                <tr key={i} className="border-b border-red-100 bg-red-50/50">
                  <td className="py-2 px-3">{p.name}</td>
                  <td className="py-2 px-3 text-right">{formatARS(p.list_price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>
      )}

      {/* Actions */}
      <div className="flex gap-4 justify-end pt-4">
        <button
          onClick={onCancel}
          disabled={loading}
          className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Cancelar
        </button>
        <button
          onClick={onConfirm}
          disabled={loading}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          {loading ? 'Aplicando...' : 'Aplicar Cambios'}
        </button>
      </div>
    </div>
  );
}

function SummaryCard({ label, count, color }: { label: string; count: number; color: string }) {
  const colors: Record<string, string> = {
    green: 'bg-green-50 text-green-700 border-green-200',
    yellow: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    gray: 'bg-gray-50 text-gray-700 border-gray-200',
    red: 'bg-red-50 text-red-700 border-red-200',
  };

  return (
    <div className={`rounded-lg border p-4 ${colors[color]}`}>
      <div className="text-2xl font-bold">{count}</div>
      <div className="text-sm">{label}</div>
    </div>
  );
}

function Section({ title, color, children }: { title: string; color: string; children: React.ReactNode }) {
  const colors: Record<string, string> = {
    green: 'border-green-200',
    yellow: 'border-yellow-200',
    red: 'border-red-200',
  };

  return (
    <div className={`border rounded-lg overflow-hidden ${colors[color]}`}>
      <h3 className="font-semibold px-4 py-3 bg-gray-50 border-b">{title}</h3>
      {children}
    </div>
  );
}
