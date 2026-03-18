'use client';

import { useEffect, useState, useCallback } from 'react';
import { Save } from 'lucide-react';
import CategoryMarkup from '@/components/CategoryMarkup';
import { Category } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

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
      <h1 className="text-2xl font-bold tracking-tight mb-6">Configuración</h1>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base">Markup por defecto</CardTitle>
          <CardDescription>
            Este porcentaje se usa para productos y categorías sin markup específico.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Label htmlFor="default-markup" className="sr-only">
                Markup %
              </Label>
              <Input
                id="default-markup"
                type="number"
                value={defaultMarkup}
                onChange={e => setDefaultMarkup(e.target.value)}
                className="w-24 text-center"
                min="0"
                step="1"
              />
              <span className="text-sm text-muted-foreground">%</span>
            </div>
            <Button
              onClick={saveDefaultMarkup}
              disabled={saving || defaultMarkup === savedMarkup}
              size="sm"
            >
              <Save className="w-4 h-4 mr-2" />
              {saving ? 'Guardando...' : 'Guardar'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Markup por categoría</CardTitle>
          <CardDescription>
            Definí un markup específico por categoría. Si no se define, se usa el markup por
            defecto. La columna &quot;Efectivo&quot; muestra el markup que realmente se aplica.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CategoryMarkup
            categories={categories}
            defaultMarkup={parseFloat(defaultMarkup)}
            onUpdate={handleCategoryUpdate}
          />
        </CardContent>
      </Card>
    </div>
  );
}
