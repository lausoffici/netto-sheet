'use client';

import { useState } from 'react';
import { Category } from '@/lib/types';

interface CategoryMarkupProps {
  categories: Category[];
  defaultMarkup: number;
  onUpdate: (categoryId: number, markup: number | null) => void;
}

export default function CategoryMarkup({ categories, defaultMarkup, onUpdate }: CategoryMarkupProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editValue, setEditValue] = useState('');

  const startEdit = (cat: Category) => {
    setEditingId(cat.id);
    setEditValue(cat.markup_percent !== null ? String(cat.markup_percent) : '');
  };

  const saveEdit = (catId: number) => {
    const value = editValue.trim() === '' ? null : parseFloat(editValue);
    onUpdate(catId, value);
    setEditingId(null);
  };

  if (categories.length === 0) {
    return (
      <p className="text-gray-500 text-sm">
        No hay categorías. Subí un PDF para crear categorías automáticamente.
      </p>
    );
  }

  return (
    <div className="border rounded-lg overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 border-b">
            <th className="text-left px-4 py-3 font-semibold text-gray-600">Categoría</th>
            <th className="text-center px-4 py-3 font-semibold text-gray-600">Markup %</th>
            <th className="text-center px-4 py-3 font-semibold text-gray-600">Efectivo</th>
          </tr>
        </thead>
        <tbody>
          {categories.map(cat => (
            <tr key={cat.id} className="border-b hover:bg-gray-50">
              <td className="px-4 py-2">{cat.name}</td>
              <td className="px-4 py-2 text-center">
                {editingId === cat.id ? (
                  <input
                    type="number"
                    value={editValue}
                    onChange={e => setEditValue(e.target.value)}
                    onBlur={() => saveEdit(cat.id)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') saveEdit(cat.id);
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                    className="w-20 px-2 py-1 border rounded text-center"
                    autoFocus
                    placeholder="—"
                  />
                ) : (
                  <button
                    onClick={() => startEdit(cat)}
                    className="px-2 py-1 hover:bg-blue-50 rounded cursor-pointer min-w-[3rem]"
                  >
                    {cat.markup_percent !== null ? `${cat.markup_percent}%` : '—'}
                  </button>
                )}
              </td>
              <td className="px-4 py-2 text-center text-gray-500">
                {cat.markup_percent ?? defaultMarkup}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
