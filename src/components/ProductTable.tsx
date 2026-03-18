'use client';

import { useState } from 'react';
import { Package } from 'lucide-react';
import { ProductWithCategory } from '@/lib/types';
import { formatARS } from '@/lib/format';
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
      <div className="flex flex-col items-center gap-3 py-16 text-muted-foreground">
        <Package className="w-10 h-10 opacity-30" />
        <p className="text-sm">No hay productos. Subí un PDF para comenzar.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Categoría</TableHead>
            <TableHead>Producto</TableHead>
            <TableHead className="text-right">Precio Lista</TableHead>
            <TableHead className="text-right">Precio Efectivo</TableHead>
            <TableHead className="text-center">Markup %</TableHead>
            <TableHead className="text-right">Precio Venta</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map(product => (
            <TableRow key={product.id}>
              <TableCell>
                <Badge variant="outline" className="text-xs font-normal">
                  {product.category_name}
                </Badge>
              </TableCell>
              <TableCell className="font-medium">{product.name}</TableCell>
              <TableCell className="text-right text-muted-foreground">
                {formatARS(product.list_price)}
              </TableCell>
              <TableCell className="text-right text-muted-foreground">
                {formatARS(product.cash_price)}
              </TableCell>
              <TableCell className="text-center">
                {editingId === product.id ? (
                  <Input
                    type="number"
                    value={editValue}
                    onChange={e => setEditValue(e.target.value)}
                    onBlur={() => saveEdit(product.id)}
                    onKeyDown={e => handleKeyDown(e, product.id)}
                    className="w-20 text-center h-7 text-sm"
                    autoFocus
                    placeholder="—"
                  />
                ) : (
                  <button
                    onClick={() => startEdit(product)}
                    className="px-2 py-0.5 rounded text-sm hover:bg-muted transition-colors min-w-[3rem] cursor-pointer"
                    title="Clic para editar"
                  >
                    {product.effective_markup}%
                  </button>
                )}
              </TableCell>
              <TableCell className="text-right font-semibold text-green-600">
                {formatARS(product.sell_price)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
