'use client';

import { useEffect, useRef } from 'react';
import { Alert } from '@/lib/types';

const severityColors: Record<string, string> = {
  critical: '#FF0000',
  high: '#E94560',
  medium: '#FD7E14',
  low: '#FFC107',
};

type Props = {
  alerts: Alert[];
};

export function AlertMap({ alerts }: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<unknown>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!mapRef.current) return;

    // Dynamically import leaflet to avoid SSR issues
    import('leaflet').then((L) => {
      if (!mapRef.current) return;

      // Avoid re-initializing if map already exists
      if (mapInstanceRef.current) {
        (mapInstanceRef.current as ReturnType<typeof L.map>).remove();
        mapInstanceRef.current = null;
      }

      // Fix default icon paths for Next.js
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });

      const map = L.map(mapRef.current).setView([12.6392, -8.0029], 7);
      mapInstanceRef.current = map;

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);

      alerts.forEach((alert) => {
        if (alert.latitude == null || alert.longitude == null) return;
        const color = severityColors[alert.severity] ?? '#FD7E14';
        const circle = L.circleMarker([alert.latitude, alert.longitude], {
          radius: alert.is_emergency ? 12 : 8,
          fillColor: color,
          fillOpacity: 0.7,
          color: color,
          weight: 2,
        }).addTo(map);

        circle.bindPopup(
          `<strong>${alert.title}</strong><br/>` +
            `Sévérité: ${alert.severity}<br/>` +
            `Score: ${alert.credibility_score}` +
            (alert.description ? `<br/>${alert.description}` : '')
        );
      });
    });

    return () => {
      if (mapInstanceRef.current) {
        (mapInstanceRef.current as { remove: () => void }).remove();
        mapInstanceRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alerts]);

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-css-tags */}
      <link
        rel="stylesheet"
        href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
      />
      <div
        ref={mapRef}
        className="h-[400px] w-full rounded-lg overflow-hidden border border-border"
        style={{ zIndex: 0 }}
      />
    </>
  );
}
