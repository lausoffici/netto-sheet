'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Package, Layers, TrendingUp, FileUp } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

interface DashboardData {
  totalProducts: number;
  totalCategories: number;
  defaultMarkup: number;
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    async function load() {
      const [productsRes, categoriesRes, settingsRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/categories'),
        fetch('/api/settings'),
      ]);
      const products = await productsRes.json();
      const categories = await categoriesRes.json();
      const settings = await settingsRes.json();

      setData({
        totalProducts: Array.isArray(products) ? products.length : 0,
        totalCategories: Array.isArray(categories) ? categories.length : 0,
        defaultMarkup: parseFloat(settings.default_markup || '30'),
      });
    }
    load();
  }, []);

  if (!data) {
    return (
      <div>
        <Skeleton className="h-8 w-36 mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[...Array(3)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard label="Productos activos" value={String(data.totalProducts)} icon={Package} />
        <StatCard label="Categorías" value={String(data.totalCategories)} icon={Layers} />
        <StatCard label="Markup default" value={`${data.defaultMarkup}%`} icon={TrendingUp} />
      </div>

      {data.totalProducts === 0 && (
        <Card>
          <CardContent className="p-12 flex flex-col items-center text-center gap-4">
            <div className="p-4 bg-muted rounded-full">
              <FileUp className="w-8 h-8 text-muted-foreground" />
            </div>
            <div>
              <p className="font-semibold text-foreground">No hay productos cargados</p>
              <p className="text-sm text-muted-foreground mt-1">
                Subí un PDF de la lista de precios para comenzar
              </p>
            </div>
            <Button asChild>
              <Link href="/upload">Subir PDF</Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-3xl font-bold tracking-tight mt-1">{value}</p>
          </div>
          <div className="p-2 bg-primary/10 rounded-md">
            <Icon className="w-5 h-5 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
