'use client';

import { useEffect, useState, useCallback } from 'react';
import CategoryMarkup from '@/components/CategoryMarkup';
import { Category } from '@/lib/types';

export default function SettingsPage() {
  const [defaultMarkup, setDefaultMarkup] = useState<string>('30');
  const [savedMarkup, setSavedMarkup] = useState<string>('30');
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    const [settingsRes, categoriesRes] = await Promise.all([
      fetch('/api/settings'),
      fetch('/api/categories'),
    ]);
    const settings = await settingsRes.json();
    const cats = await categoriesRes.json();

    const markup = settings.default_markup || '30';
    setDefaultMarkup(markup);
    setSavedMarkup(markup);
    setCategories(Array.isArray(cats) ? cats : []);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const saveDefaultMarkup = async () => {
    setSaving(true);
    await fetch('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ default_markup: defaultMarkup }),
    });
    setSavedMarkup(defaultMarkup);
    setSaving(false);
  };

  const handleCategoryUpdate = async (categoryId: number, markup: number | null) => {
    await fetch('/api/categories', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: categoryId, markup_percent: markup }),
    });
    loadData();
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Configuración</h1>

      {/* Default markup */}
      <div className="bg-white rounded-lg border p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Markup por defecto</h2>
        <p className="text-sm text-gray-500 mb-4">
          Este porcentaje se usa para productos y categorías sin markup específico.
        </p>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={defaultMarkup}
              onChange={e => setDefaultMarkup(e.target.value)}
              className="w-24 px-3 py-2 border rounded-lg text-center"
              min="0"
              step="1"
            />
            <span className="text-gray-500">%</span>
          </div>
          <button
            onClick={saveDefaultMarkup}
            disabled={saving || defaultMarkup === savedMarkup}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 text-sm"
          >
            {saving ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </div>

      {/* Category markups */}
      <div className="bg-white rounded-lg border p-6">
        <h2 className="text-lg font-semibold mb-4">Markup por categoría</h2>
        <p className="text-sm text-gray-500 mb-4">
          Definí un markup específico por categoría. Si no se define, se usa el markup por defecto.
          La columna &quot;Efectivo&quot; muestra el markup que realmente se aplica.
        </p>
        <CategoryMarkup
          categories={categories}
          defaultMarkup={parseFloat(defaultMarkup)}
          onUpdate={handleCategoryUpdate}
        />
      </div>
    </div>
  );
}
