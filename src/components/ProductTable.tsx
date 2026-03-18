'use client';

import { useState } from 'react';
import { ProductWithCategory } from '@/lib/types';
import { formatARS } from '@/lib/format';

interface ProductTableProps {
  products: ProductWithCategory[];
  onMarkupChange: (productId: number, markup: number | null) => void;
}

export default function ProductTable({ products, onMarkupChange }: ProductTableProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editValue, setEditValue] = useState('');

  const startEdit = (product: ProductWithCategory) => {
    setEditingId(product.id);
    setEditValue(product.markup_percent !== null ? String(product.markup_percent) : '');
  };

  const saveEdit = (productId: number) => {
    const value = editValue.trim() === '' ? null : parseFloat(editValue);
    onMarkupChange(productId, value);
    setEditingId(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent, productId: number) => {
    if (e.key === 'Enter') saveEdit(productId);
    if (e.key === 'Escape') setEditingId(null);
  };

  if (products.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        No hay productos. Subí un PDF para comenzar.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200">
            <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Categoría</th>
            <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Producto</th>
            <th className="text-right px-4 py-3 text-sm font-semibold text-gray-600">Precio Lista</th>
            <th className="text-right px-4 py-3 text-sm font-semibold text-gray-600">Precio Efectivo</th>
            <th className="text-center px-4 py-3 text-sm font-semibold text-gray-600">Markup %</th>
            <th className="text-right px-4 py-3 text-sm font-semibold text-gray-600">Precio Venta</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product, i) => (
            <tr
              key={product.id}
              className={`border-b border-gray-100 hover:bg-gray-50 ${
                i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
              }`}
            >
              <td className="px-4 py-2 text-sm text-gray-500">{product.category_name}</td>
              <td className="px-4 py-2 text-sm font-medium">{product.name}</td>
              <td className="px-4 py-2 text-sm text-right">{formatARS(product.list_price)}</td>
              <td className="px-4 py-2 text-sm text-right">{formatARS(product.cash_price)}</td>
              <td className="px-4 py-2 text-sm text-center">
                {editingId === product.id ? (
                  <input
                    type="number"
                    value={editValue}
                    onChange={e => setEditValue(e.target.value)}
                    onBlur={() => saveEdit(product.id)}
                    onKeyDown={e => handleKeyDown(e, product.id)}
                    className="w-20 px-2 py-1 border rounded text-center text-sm"
                    autoFocus
                    placeholder="—"
                  />
                ) : (
                  <button
                    onClick={() => startEdit(product)}
                    className="px-2 py-1 hover:bg-blue-50 rounded cursor-pointer min-w-[3rem]"
                    title="Hacer clic para editar"
                  >
                    {product.effective_markup}%
                  </button>
                )}
              </td>
              <td className="px-4 py-2 text-sm text-right font-semibold text-green-700">
                {formatARS(product.sell_price)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
