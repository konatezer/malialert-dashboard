'use client';

import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, Category } from '@/lib/types';

interface StatsChartsProps {
  alerts: Alert[];
  categories: Category[];
}

const SEVERITY_COLORS: Record<string, string> = {
  low: '#2ECC71',
  medium: '#FD7E14',
  high: '#E94560',
  critical: '#9B1C1C',
};

const STATUS_COLORS: Record<string, string> = {
  unverified: '#A0AEC0',
  confirmed: '#2ECC71',
  resolved: '#4299E1',
  false_alarm: '#E94560',
};

const STATUS_LABELS: Record<string, string> = {
  unverified: 'Non vérifié',
  confirmed: 'Confirmé',
  resolved: 'Résolu',
  false_alarm: 'Fausse alerte',
};

const TOOLTIP_STYLE = {
  backgroundColor: '#16213E',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '8px',
  color: '#fff',
};

export function StatsCharts({ alerts, categories }: StatsChartsProps) {
  // Alerts by category
  const byCategory = categories.map((cat) => ({
    name: cat.name_fr,
    count: alerts.filter((a) => a.category_id === cat.id).length,
    fill: cat.color,
  })).filter((d) => d.count > 0);

  // Severity distribution
  const bySeverity = (['low', 'medium', 'high', 'critical'] as const).map((sev) => ({
    name: sev === 'low' ? 'Faible' : sev === 'medium' ? 'Moyen' : sev === 'high' ? 'Élevé' : 'Critique',
    value: alerts.filter((a) => a.severity === sev).length,
    fill: SEVERITY_COLORS[sev],
  })).filter((d) => d.value > 0);

  // Status breakdown
  const byStatus = (['unverified', 'confirmed', 'resolved', 'false_alarm'] as const).map((st) => ({
    name: STATUS_LABELS[st],
    count: alerts.filter((a) => a.status === st).length,
    fill: STATUS_COLORS[st],
  }));

  // False alert rate
  const falseAlerts = alerts.filter((a) => a.status === 'false_alarm').length;
  const falseRate = alerts.length > 0 ? Math.round((falseAlerts / alerts.length) * 100) : 0;
  const rateIsHigh = falseRate > 20;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Alerts by category */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Alertes par catégorie</CardTitle>
        </CardHeader>
        <CardContent>
          {byCategory.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Aucune donnée</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={byCategory} margin={{ top: 4, right: 8, left: -20, bottom: 40 }}>
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#A0AEC0', fontSize: 11 }}
                  angle={-30}
                  textAnchor="end"
                  interval={0}
                />
                <YAxis tick={{ fill: '#A0AEC0', fontSize: 11 }} allowDecimals={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                <Bar dataKey="count" name="Alertes" radius={[4, 4, 0, 0]}>
                  {byCategory.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Severity distribution */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Répartition par sévérité</CardTitle>
        </CardHeader>
        <CardContent>
          {bySeverity.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Aucune donnée</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={bySeverity}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  outerRadius={90}
                  label={({ name, percent }) =>
                    `${name} ${Math.round((percent ?? 0) * 100)}%`
                  }
                  labelLine={{ stroke: 'rgba(255,255,255,0.2)' }}
                >
                  {bySeverity.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend
                  formatter={(value) => (
                    <span style={{ color: '#A0AEC0', fontSize: 12 }}>{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Status breakdown — horizontal bar */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Statut des alertes</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart
              data={byStatus}
              layout="vertical"
              margin={{ top: 4, right: 16, left: 80, bottom: 4 }}
            >
              <XAxis type="number" tick={{ fill: '#A0AEC0', fontSize: 11 }} allowDecimals={false} />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fill: '#A0AEC0', fontSize: 11 }}
                width={78}
              />
              <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
              <Bar dataKey="count" name="Alertes" radius={[0, 4, 4, 0]}>
                {byStatus.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* False alert rate */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Taux de fausses alertes</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-8 gap-3">
          <span
            className="text-7xl font-bold tabular-nums"
            style={{ color: rateIsHigh ? '#E94560' : '#2ECC71' }}
          >
            {falseRate}%
          </span>
          <p className="text-sm text-muted-foreground text-center">
            {falseAlerts} fausse{falseAlerts !== 1 ? 's' : ''} alerte{falseAlerts !== 1 ? 's' : ''}{' '}
            sur {alerts.length} au total
          </p>
          {rateIsHigh ? (
            <p className="text-xs text-red-400 font-medium">
              Taux élevé — surveillance recommandée
            </p>
          ) : (
            <p className="text-xs text-green-400 font-medium">Taux dans la norme (&lt;20%)</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
