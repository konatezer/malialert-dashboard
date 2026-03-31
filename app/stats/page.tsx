'use client';

import { StatsCharts } from '@/components/stats-charts';
import { StatsHeatmap } from '@/components/stats-heatmap';
import { Card, CardContent } from '@/components/ui/card';
import { adminFetch } from '@/lib/api';
import { Alert, Category } from '@/lib/types';
import { AlertTriangle, BarChart3, Grid3X3, Siren } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

export default function StatsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [allAlerts, cats] = await Promise.all([
        adminFetch<Alert[]>('/api/v1/alerts/?include_all=true'),
        adminFetch<Category[]>('/api/v1/categories/'),
      ]);
      setAlerts(allAlerts);
      setCategories(cats);
    } catch {
      // token redirect handled by adminFetch
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const sosAlerts = alerts.filter((a) => a.is_emergency).length;
  const activeCategories = categories.filter((c) => c.is_active).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <BarChart3 className="h-7 w-7 text-primary" />
          Statistiques
        </h1>
        <p className="text-muted-foreground mt-1">
          Vue d&apos;ensemble de l&apos;activité des alertes sur la plateforme.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-primary" />
              <div>
                <p className="text-2xl font-bold">{alerts.length}</p>
                <p className="text-xs text-muted-foreground">Alertes totales</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Siren className="h-5 w-5 text-red-500" />
              <div>
                <p className="text-2xl font-bold">{sosAlerts}</p>
                <p className="text-xs text-muted-foreground">Alertes SOS</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Grid3X3 className="h-5 w-5 text-blue-400" />
              <div>
                <p className="text-2xl font-bold">{activeCategories}</p>
                <p className="text-xs text-muted-foreground">Catégories actives</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Heatmap */}
      {!loading && alerts.length > 0 && <StatsHeatmap alerts={alerts} />}

      {/* Charts */}
      {loading ? (
        <div className="py-16 text-center text-muted-foreground">Chargement des données...</div>
      ) : (
        <StatsCharts alerts={alerts} categories={categories} />
      )}
    </div>
  );
}
