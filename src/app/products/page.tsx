'use client';

import { useEffect, useState, useCallback } from 'react';
import ProductTable from '@/components/ProductTable';
import SearchBar from '@/components/SearchBar';
import { ProductWithCategory, Category } from '@/lib/types';

export default function ProductsPage() {
  const [products, setProducts] = useState<ProductWithCategory[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);

  const loadProducts = useCallback(async () => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category) params.set('category', category);

    const res = await fetch(`/api/products?${params}`);
    const data = await res.json();
    setProducts(Array.isArray(data) ? data : []);
    setLoading(false);
  }, [search, category]);

  const loadCategories = useCallback(async () => {
    const res = await fetch('/api/categories');
    const data = await res.json();
    setCategories(Array.isArray(data) ? data : []);
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    const timer = setTimeout(() => loadProducts(), 300);
    return () => clearTimeout(timer);
  }, [loadProducts]);

  const handleMarkupChange = async (productId: number, markup: number | null) => {
    await fetch(`/api/products/${productId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ markup_percent: markup }),
    });
    loadProducts();
  };

  const handleExport = () => {
    window.location.href = '/api/export';
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Productos</h1>
        <button
          onClick={handleExport}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
        >
          Exportar Excel
        </button>
      </div>

      <SearchBar
        search={search}
        onSearchChange={setSearch}
        category={category}
        onCategoryChange={setCategory}
        categories={categories}
      />

      {loading ? (
        <div className="text-gray-500 text-center py-8">Cargando...</div>
      ) : (
        <>
          <div className="text-sm text-gray-500 mb-2">
            {products.length} producto{products.length !== 1 ? 's' : ''}
          </div>
          <div className="bg-white rounded-lg border overflow-hidden">
            <ProductTable products={products} onMarkupChange={handleMarkupChange} />
          </div>
        </>
      )}
    </div>
  );
}
