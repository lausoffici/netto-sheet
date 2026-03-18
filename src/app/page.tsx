'use client';

import { useEffect, useState } from 'react';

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
    return <div className="text-gray-500">Cargando...</div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard label="Productos activos" value={String(data.totalProducts)} />
        <StatCard label="Categorías" value={String(data.totalCategories)} />
        <StatCard label="Markup default" value={`${data.defaultMarkup}%`} />
      </div>

      {data.totalProducts === 0 && (
        <div className="bg-white rounded-lg border p-8 text-center">
          <p className="text-4xl mb-4">📄</p>
          <p className="text-lg font-medium text-gray-700 mb-2">
            No hay productos cargados
          </p>
          <p className="text-gray-500 mb-4">
            Subí un PDF de la lista de precios para comenzar
          </p>
          <a
            href="/upload"
            className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Subir PDF
          </a>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white rounded-lg border p-6">
      <div className="text-3xl font-bold text-gray-800">{value}</div>
      <div className="text-sm text-gray-500 mt-1">{label}</div>
    </div>
  );
}
