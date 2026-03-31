'use client';

import { useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert } from '@/lib/types';

const severityWeight: Record<string, number> = {
  critical: 1.0,
  high: 0.75,
  medium: 0.5,
  low: 0.25,
};

const severityColors: Record<string, string> = {
  critical: '#FF0000',
  high: '#E94560',
  medium: '#FD7E14',
  low: '#FFC107',
};

type Props = {
  alerts: Alert[];
};

export function StatsHeatmap({ alerts }: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<unknown>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !mapRef.current) return;

    import('leaflet').then((L) => {
      if (!mapRef.current) return;

      if (mapInstanceRef.current) {
        (mapInstanceRef.current as ReturnType<typeof L.map>).remove();
        mapInstanceRef.current = null;
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (L.Icon.Default.prototype as any)._getIconUrl;

      const map = L.map(mapRef.current).setView([14.0, -5.0], 6);
      mapInstanceRef.current = map;

      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://carto.com/">CARTO</a>',
      }).addTo(map);

      // Group alerts by approximate grid cells for density visualization
      const gridSize = 0.3; // ~33km grid cells
      const cells: Record<string, { lat: number; lon: number; count: number; maxSeverity: string }> = {};

      alerts.forEach((alert) => {
        if (alert.latitude == null || alert.longitude == null) return;
        const gridLat = Math.round(alert.latitude / gridSize) * gridSize;
        const gridLon = Math.round(alert.longitude / gridSize) * gridSize;
        const key = `${gridLat},${gridLon}`;

        if (!cells[key]) {
          cells[key] = { lat: gridLat, lon: gridLon, count: 0, maxSeverity: 'low' };
        }
        cells[key].count += 1;
        const currentWeight = severityWeight[cells[key].maxSeverity] || 0;
        const newWeight = severityWeight[alert.severity] || 0;
        if (newWeight > currentWeight) {
          cells[key].maxSeverity = alert.severity;
        }
      });

      // Render heat circles
      const maxCount = Math.max(...Object.values(cells).map((c) => c.count), 1);

      Object.values(cells).forEach((cell) => {
        const intensity = cell.count / maxCount;
        const baseRadius = 15000 + intensity * 35000; // 15km to 50km
        const color = severityColors[cell.maxSeverity] || '#FD7E14';

        L.circle([cell.lat, cell.lon], {
          radius: baseRadius,
          fillColor: color,
          fillOpacity: 0.15 + intensity * 0.35,
          color: color,
          weight: 1,
          opacity: 0.3 + intensity * 0.4,
        }).addTo(map).bindPopup(
          `<strong>${cell.count} alerte${cell.count > 1 ? 's' : ''}</strong><br/>` +
          `Sévérité max: ${cell.maxSeverity}`
        );
      });

      // Also add individual markers
      alerts.forEach((alert) => {
        if (alert.latitude == null || alert.longitude == null) return;
        const color = severityColors[alert.severity] || '#FD7E14';
        L.circleMarker([alert.latitude, alert.longitude], {
          radius: alert.is_emergency ? 6 : 4,
          fillColor: color,
          fillOpacity: 0.8,
          color: '#fff',
          weight: 1,
        }).addTo(map).bindPopup(
          `<strong>${alert.title}</strong><br/>` +
          `Sévérité: ${alert.severity}<br/>` +
          `Score: ${alert.credibility_score}`
        );
      });
    });

    return () => {
      if (mapInstanceRef.current) {
        (mapInstanceRef.current as { remove: () => void }).remove();
        mapInstanceRef.current = null;
      }
    };
  }, [alerts]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Carte de chaleur des zones dangereuses</CardTitle>
      </CardHeader>
      <CardContent>
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
        <div
          ref={mapRef}
          className="h-[450px] w-full rounded-lg overflow-hidden border border-border"
          style={{ zIndex: 0 }}
        />
        <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <div className="h-3 w-3 rounded-full" style={{ backgroundColor: '#FFC107' }} />
            Faible
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-3 w-3 rounded-full" style={{ backgroundColor: '#FD7E14' }} />
            Moyen
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-3 w-3 rounded-full" style={{ backgroundColor: '#E94560' }} />
            Élevé
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-3 w-3 rounded-full" style={{ backgroundColor: '#FF0000' }} />
            Critique
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
