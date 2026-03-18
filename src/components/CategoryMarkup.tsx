'use client';

import { useState } from 'react';
import { Category } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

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
      <p className="text-muted-foreground text-sm">
        No hay categorías. Subí un PDF para crear categorías automáticamente.
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Categoría</TableHead>
          <TableHead className="text-center">Markup %</TableHead>
          <TableHead className="text-center">Efectivo</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {categories.map(cat => (
          <TableRow key={cat.id}>
            <TableCell className="font-medium">{cat.name}</TableCell>
            <TableCell className="text-center">
              {editingId === cat.id ? (
                <Input
                  type="number"
                  value={editValue}
                  onChange={e => setEditValue(e.target.value)}
                  onBlur={() => saveEdit(cat.id)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') saveEdit(cat.id);
                    if (e.key === 'Escape') setEditingId(null);
                  }}
                  className="w-20 text-center h-7 text-sm mx-auto"
                  autoFocus
                  placeholder="—"
                />
              ) : (
                <button
                  onClick={() => startEdit(cat)}
                  className="px-2 py-0.5 rounded text-sm hover:bg-muted transition-colors min-w-[3rem] cursor-pointer"
                >
                  {cat.markup_percent !== null ? `${cat.markup_percent}%` : '—'}
                </button>
              )}
            </TableCell>
            <TableCell className="text-center">
              {cat.markup_percent !== null ? (
                <Badge variant="outline">{cat.markup_percent}%</Badge>
              ) : (
                <Badge variant="secondary" className="text-muted-foreground">
                  {defaultMarkup}%
                </Badge>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
