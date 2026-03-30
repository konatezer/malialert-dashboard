'use client';

import { useEffect, useState, useCallback } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { AlertTriangle, CheckCircle, XCircle, Clock } from 'lucide-react';
import { AlertTable } from '@/components/alert-table';
import { AlertMap } from '@/components/alert-map';
import { Alert, Category } from '@/lib/types';
import { adminFetch } from '@/lib/api';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [pendingAlerts, setPendingAlerts] = useState<Alert[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [allAlerts, pending, cats] = await Promise.all([
        adminFetch<Alert[]>('/api/v1/alerts/?include_all=true'),
        adminFetch<Alert[]>('/api/v1/moderation/pending'),
        adminFetch<Category[]>('/api/v1/categories/'),
      ]);
      setAlerts(allAlerts);
      setPendingAlerts(pending);
      setCategories(cats);
    } catch {
      // silently ignore — token redirect handled by adminFetch
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const confirmed = alerts.filter((a) => a.status === 'confirmed').length;
  const rejected = alerts.filter((a) => a.status === 'false_alarm').length;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Modération des alertes</h1>

      {/* Stats cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-orange-500" />
              <div>
                <p className="text-2xl font-bold">{pendingAlerts.length}</p>
                <p className="text-xs text-muted-foreground">En attente</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-primary" />
              <div>
                <p className="text-2xl font-bold">{alerts.length}</p>
                <p className="text-xs text-muted-foreground">Total</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-2xl font-bold">{confirmed}</p>
                <p className="text-xs text-muted-foreground">Confirmées</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <XCircle className="h-5 w-5 text-red-500" />
              <div>
                <p className="text-2xl font-bold">{rejected}</p>
                <p className="text-xs text-muted-foreground">Rejetées</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Map */}
      {!loading && <AlertMap alerts={alerts} />}

      {/* Tabs */}
      <Tabs defaultValue={0}>
        <TabsList>
          <TabsTrigger value={0}>
            En attente ({pendingAlerts.length})
          </TabsTrigger>
          <TabsTrigger value={1}>
            Toutes ({alerts.length})
          </TabsTrigger>
        </TabsList>
        <TabsContent value={0}>
          <div className="rounded-lg border border-border bg-card mt-2">
            {loading ? (
              <div className="py-12 text-center text-muted-foreground">Chargement...</div>
            ) : (
              <AlertTable
                alerts={pendingAlerts}
                categories={categories}
                onRefresh={fetchData}
              />
            )}
          </div>
        </TabsContent>
        <TabsContent value={1}>
          <div className="rounded-lg border border-border bg-card mt-2">
            {loading ? (
              <div className="py-12 text-center text-muted-foreground">Chargement...</div>
            ) : (
              <AlertTable
                alerts={alerts}
                categories={categories}
                onRefresh={fetchData}
              />
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
