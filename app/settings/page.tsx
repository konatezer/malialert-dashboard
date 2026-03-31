'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { adminFetch } from '@/lib/api';
import { Ban, Check, Eye, Gauge, Loader2, Shield } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

type ConfigMap = Record<string, Record<string, unknown>>;

export default function SettingsPage() {
  const [configs, setConfigs] = useState<ConfigMap>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  const fetchConfigs = useCallback(async () => {
    try {
      const data = await adminFetch<{ key: string; value: Record<string, unknown> }[]>('/api/v1/moderation/config');
      const map: ConfigMap = {};
      data.forEach((c) => { map[c.key] = c.value; });
      setConfigs(map);
    } catch {
      // fallback to defaults
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchConfigs(); }, [fetchConfigs]);

  const saveConfig = async (key: string, value: Record<string, unknown>) => {
    setSaving(key);
    try {
      await adminFetch(`/api/v1/moderation/config/${key}`, { method: 'PUT', body: { value } });
      setConfigs((prev) => ({ ...prev, [key]: value }));
      setSaved(key);
      setTimeout(() => setSaved(null), 2000);
    } catch {
      // silently fail
    }
    setSaving(null);
  };

  const neutralMode = (configs.neutral_mode?.enabled as boolean) ?? true;
  const credThresholds = configs.credibility_thresholds ?? { hidden: 0, unverified: 2, probable: 5 };
  const suspThresholds = configs.suspension_thresholds ?? { false_alerts_limit: 3 };
  const visibilityRadius = configs.default_visibility_radius_km ?? { radius: 50 };

  const [politicalNeutrality, setPoliticalNeutrality] = useState(true);
  const [hiddenThreshold, setHiddenThreshold] = useState('0');
  const [unverifiedThreshold, setUnverifiedThreshold] = useState('2');
  const [probableThreshold, setProbableThreshold] = useState('5');
  const [falseAlertsLimit, setFalseAlertsLimit] = useState('3');
  const [rateLimit, setRateLimit] = useState('5');

  useEffect(() => {
    if (!loading) {
      setPoliticalNeutrality(neutralMode);
      setHiddenThreshold(String(credThresholds.hidden ?? 0));
      setUnverifiedThreshold(String(credThresholds.unverified ?? 2));
      setProbableThreshold(String(credThresholds.probable ?? 5));
      setFalseAlertsLimit(String(suspThresholds.false_alerts_limit ?? 3));
      setRateLimit(String(visibilityRadius.radius ?? 50));
    }
  }, [loading]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Shield className="h-7 w-7 text-primary" />
          Paramètres système
        </h1>
        <p className="text-muted-foreground mt-1">
          Configuration de la modération et des règles anti-abus de la plateforme.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Neutralité politique */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <Shield className="h-5 w-5 text-primary" />
              <div>
                <CardTitle className="text-base">Neutralité politique</CardTitle>
                <CardDescription>
                  Masque automatiquement les alertes à contenu politique sensible.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between rounded-lg border border-border px-4 py-3">
              <div>
                <p className="text-sm font-medium">Filtrage activé</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Les alertes politiques sont mises en attente de modération
                </p>
              </div>
              <Switch
                checked={politicalNeutrality}
                onCheckedChange={setPoliticalNeutrality}
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              disabled={saving === 'neutral_mode'}
              onClick={() => saveConfig('neutral_mode', { enabled: politicalNeutrality })}
            >
              {saving === 'neutral_mode' ? <Loader2 className="h-4 w-4 animate-spin" /> : saved === 'neutral_mode' ? <><Check className="h-4 w-4 mr-1" /> Sauvegardé</> : 'Sauvegarder'}
            </Button>
          </CardContent>
        </Card>

        {/* Seuils de crédibilité */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <Gauge className="h-5 w-5 text-blue-400" />
              <div>
                <CardTitle className="text-base">Seuils de crédibilité</CardTitle>
                <CardDescription>
                  Score minimum pour chaque niveau de visibilité (0–100).
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="hidden-threshold" className="text-xs">
                  Seuil masqué (score &lt; x)
                </Label>
                <Input
                  id="hidden-threshold"
                  type="number"
                  min={0}
                  max={100}
                  value={hiddenThreshold}
                  onChange={(e) => setHiddenThreshold(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="unverified-threshold" className="text-xs">
                  Seuil non vérifié (score &lt; x)
                </Label>
                <Input
                  id="unverified-threshold"
                  type="number"
                  min={0}
                  max={100}
                  value={unverifiedThreshold}
                  onChange={(e) => setUnverifiedThreshold(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="probable-threshold" className="text-xs">
                  Seuil probable (score &lt; x)
                </Label>
                <Input
                  id="probable-threshold"
                  type="number"
                  min={0}
                  max={100}
                  value={probableThreshold}
                  onChange={(e) => setProbableThreshold(e.target.value)}
                />
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              disabled={saving === 'credibility_thresholds'}
              onClick={() => saveConfig('credibility_thresholds', {
                hidden: Number(hiddenThreshold),
                unverified: Number(unverifiedThreshold),
                probable: Number(probableThreshold),
              })}
            >
              {saving === 'credibility_thresholds' ? <Loader2 className="h-4 w-4 animate-spin" /> : saved === 'credibility_thresholds' ? <><Check className="h-4 w-4 mr-1" /> Sauvegardé</> : 'Sauvegarder'}
            </Button>
          </CardContent>
        </Card>

        {/* Anti-abus */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <Ban className="h-5 w-5 text-red-400" />
              <div>
                <CardTitle className="text-base">Anti-abus</CardTitle>
                <CardDescription>
                  Limites automatiques pour détecter les comportements abusifs.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="false-alerts-limit" className="text-xs">
                  Limite de fausses alertes avant suspension
                </Label>
                <Input
                  id="false-alerts-limit"
                  type="number"
                  min={1}
                  value={falseAlertsLimit}
                  onChange={(e) => setFalseAlertsLimit(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="rate-limit" className="text-xs">
                  Limite d&apos;alertes par heure (rate limit)
                </Label>
                <Input
                  id="rate-limit"
                  type="number"
                  min={1}
                  value={rateLimit}
                  onChange={(e) => setRateLimit(e.target.value)}
                />
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              disabled={saving === 'suspension_thresholds'}
              onClick={() => saveConfig('suspension_thresholds', {
                false_alerts_limit: Number(falseAlertsLimit),
              })}
            >
              {saving === 'suspension_thresholds' ? <Loader2 className="h-4 w-4 animate-spin" /> : saved === 'suspension_thresholds' ? <><Check className="h-4 w-4 mr-1" /> Sauvegardé</> : 'Sauvegarder'}
            </Button>
          </CardContent>
        </Card>

        {/* Administrateurs */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <Eye className="h-5 w-5 text-orange-400" />
              <div>
                <CardTitle className="text-base">Administrateurs</CardTitle>
                <CardDescription>
                  Gestion des comptes administrateurs et des permissions.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center py-8 gap-3">
            <Badge variant="outline" className="text-orange-400 border-orange-400/30 text-sm px-4 py-1.5">
              Prochainement
            </Badge>
            <p className="text-xs text-muted-foreground text-center max-w-xs">
              La gestion des administrateurs sera disponible dans une prochaine version de la plateforme.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
