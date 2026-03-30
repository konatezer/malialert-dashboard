'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { CategoryForm } from '@/components/category-form';
import { Category } from '@/lib/types';
import { adminFetch } from '@/lib/api';

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const cats = await adminFetch<Category[]>('/api/v1/categories/');
      setCategories(cats);
    } catch {
      // token redirect handled by adminFetch
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const toggleActive = async (cat: Category) => {
    try {
      await adminFetch(`/api/v1/categories/${cat.id}`, {
        method: 'PUT',
        body: { is_active: !cat.is_active },
      });
      fetchCategories();
    } catch {}
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Catégories</h1>
          <p className="text-muted-foreground mt-1">
            Gérez les catégories d&apos;alertes disponibles dans l&apos;application.
          </p>
        </div>
        <CategoryForm onCreated={fetchCategories} />
      </div>

      <div className="rounded-lg border border-border bg-card">
        {loading ? (
          <div className="py-12 text-center text-muted-foreground">Chargement...</div>
        ) : categories.length === 0 ? (
          <div className="py-12 text-center text-muted-foreground">
            Aucune catégorie trouvée.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Couleur</TableHead>
                <TableHead>Français</TableHead>
                <TableHead>Bambara</TableHead>
                <TableHead>Icône</TableHead>
                <TableHead>Active</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((cat) => (
                <TableRow key={cat.id}>
                  <TableCell>
                    <div
                      className="h-6 w-6 rounded-full border border-border"
                      style={{ backgroundColor: cat.color }}
                    />
                  </TableCell>
                  <TableCell className="font-medium">{cat.name_fr}</TableCell>
                  <TableCell className="italic text-muted-foreground">
                    {cat.name_bm || '—'}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{cat.icon}</Badge>
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={cat.is_active}
                      onCheckedChange={() => toggleActive(cat)}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
