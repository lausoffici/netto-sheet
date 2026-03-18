'use client';

import { Check, X, Loader2 } from 'lucide-react';
import { DiffResult } from '@/lib/types';
import { formatARS } from '@/lib/format';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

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

      <p className="text-sm text-muted-foreground">
        Total de productos parseados: {totalParsed}
      </p>

      {/* New products */}
      {diff.new_products.length > 0 && (
        <Section title="Productos nuevos" color="green">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Categoría</TableHead>
                <TableHead>Producto</TableHead>
                <TableHead className="text-right">Precio Lista</TableHead>
                <TableHead className="text-right">Precio Efectivo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {diff.new_products.map((p, i) => (
                <TableRow key={i} className="bg-green-50/50 hover:bg-green-50">
                  <TableCell className="text-muted-foreground">{p.category}</TableCell>
                  <TableCell>{p.name}</TableCell>
                  <TableCell className="text-right">{formatARS(p.list_price)}</TableCell>
                  <TableCell className="text-right">{formatARS(p.cash_price)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Section>
      )}

      {/* Price changes */}
      {diff.price_changed.length > 0 && (
        <Section title="Precios modificados" color="yellow">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Producto</TableHead>
                <TableHead className="text-right">Lista anterior</TableHead>
                <TableHead className="text-right">Lista nuevo</TableHead>
                <TableHead className="text-right">Efectivo anterior</TableHead>
                <TableHead className="text-right">Efectivo nuevo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {diff.price_changed.map((item, i) => (
                <TableRow key={i} className="bg-yellow-50/50 hover:bg-yellow-50">
                  <TableCell>{item.product.name}</TableCell>
                  <TableCell className="text-right text-muted-foreground line-through">
                    {formatARS(item.product.list_price)}
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {formatARS(item.new_list_price)}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground line-through">
                    {formatARS(item.product.cash_price)}
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {formatARS(item.new_cash_price)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Section>
      )}

      {/* Removed */}
      {diff.removed.length > 0 && (
        <Section title="Productos eliminados" color="red">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Producto</TableHead>
                <TableHead className="text-right">Último precio lista</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {diff.removed.map((p, i) => (
                <TableRow key={i} className="bg-red-50/50 hover:bg-red-50">
                  <TableCell>{p.name}</TableCell>
                  <TableCell className="text-right">{formatARS(p.list_price)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Section>
      )}

      {/* Actions */}
      <div className="flex gap-3 justify-end pt-4 border-t">
        <Button variant="outline" onClick={onCancel} disabled={loading}>
          <X className="w-4 h-4 mr-2" />
          Cancelar
        </Button>
        <Button onClick={onConfirm} disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Aplicando...
            </>
          ) : (
            <>
              <Check className="w-4 h-4 mr-2" />
              Aplicar Cambios
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

function SummaryCard({ label, count, color }: { label: string; count: number; color: string }) {
  const config: Record<string, { border: string; count: string }> = {
    green:  { border: 'border-green-200',  count: 'text-green-700' },
    yellow: { border: 'border-yellow-200', count: 'text-yellow-700' },
    gray:   { border: 'border-slate-200',  count: 'text-slate-700' },
    red:    { border: 'border-red-200',    count: 'text-red-700' },
  };
  const c = config[color];

  return (
    <Card className={c.border}>
      <CardContent className="p-4">
        <p className={`text-2xl font-bold ${c.count}`}>{count}</p>
        <p className="text-sm text-muted-foreground mt-0.5">{label}</p>
      </CardContent>
    </Card>
  );
}

function Section({
  title,
  color,
  children,
}: {
  title: string;
  color: string;
  children: React.ReactNode;
}) {
  const accent: Record<string, string> = {
    green:  'border-l-4 border-l-green-500',
    yellow: 'border-l-4 border-l-yellow-500',
    red:    'border-l-4 border-l-red-500',
  };

  return (
    <div className={`border rounded-lg overflow-hidden ${accent[color]}`}>
      <div className="px-4 py-3 bg-muted/50 border-b">
        <h3 className="font-semibold text-sm">{title}</h3>
      </div>
      {children}
    </div>
  );
}
