'use client';

import { useEffect, useState, useCallback } from 'react';
import { Users } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Alert } from '@/lib/types';
import { adminFetch } from '@/lib/api';

interface ReporterRow {
  hash: string;
  total: number;
  falseAlerts: number;
}

export default function UsersPage() {
  const [reporters, setReporters] = useState<ReporterRow[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const alerts = await adminFetch<Alert[]>('/api/v1/alerts/?include_all=true');

      // Group by anonymous_reporter_hash
      const map = new Map<string, ReporterRow>();
      for (const alert of alerts) {
        const hash = alert.anonymous_reporter_hash;
        if (!hash) continue;
        const existing = map.get(hash);
        if (existing) {
          existing.total += 1;
          if (alert.status === 'false_alarm') existing.falseAlerts += 1;
        } else {
          map.set(hash, {
            hash,
            total: 1,
            falseAlerts: alert.status === 'false_alarm' ? 1 : 0,
          });
        }
      }

      // Sort by total desc
      const rows = Array.from(map.values()).sort((a, b) => b.total - a.total);
      setReporters(rows);
    } catch {
      // token redirect handled by adminFetch
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Users className="h-7 w-7 text-primary" />
          Utilisateurs
        </h1>
        <p className="text-muted-foreground mt-1">
          Les reporters sont identifiés par un hash anonyme — aucune donnée personnelle n&apos;est stockée.
        </p>
      </div>

      <div className="rounded-lg border border-border bg-card">
        {loading ? (
          <div className="py-12 text-center text-muted-foreground">Chargement...</div>
        ) : reporters.length === 0 ? (
          <div className="py-12 text-center text-muted-foreground">
            Aucun reporter trouvé.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID Reporter</TableHead>
                <TableHead className="text-right">Alertes totales</TableHead>
                <TableHead className="text-right">Fausses alertes</TableHead>
                <TableHead className="text-right">Statut</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reporters.map((row) => {
                const isSuspect = row.falseAlerts >= 3;
                return (
                  <TableRow key={row.hash}>
                    <TableCell className="font-mono text-sm text-muted-foreground">
                      {row.hash.slice(0, 16)}&hellip;
                    </TableCell>
                    <TableCell className="text-right font-medium">{row.total}</TableCell>
                    <TableCell className="text-right">
                      <span className={row.falseAlerts > 0 ? 'text-red-400 font-medium' : ''}>
                        {row.falseAlerts}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      {isSuspect ? (
                        <Badge variant="destructive">Suspect</Badge>
                      ) : (
                        <Badge variant="outline" className="text-green-400 border-green-400/30">
                          Normal
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
