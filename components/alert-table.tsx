'use client';

import { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle, XCircle, Clock } from 'lucide-react';
import { Alert, Category } from '@/lib/types';
import { adminFetch } from '@/lib/api';

const severityColors: Record<string, string> = {
  critical: 'bg-red-600 text-white',
  high: 'bg-red-500 text-white',
  medium: 'bg-orange-500 text-white',
  low: 'bg-yellow-500 text-black',
};

const statusLabels: Record<string, string> = {
  unverified: 'Non vérifié',
  confirmed: 'Confirmé',
  resolved: 'Résolu',
  false_alarm: 'Fausse alerte',
};

type Props = {
  alerts: Alert[];
  categories: Category[];
  onRefresh: () => void;
};

function VerifyDialog({ alertId, onRefresh }: { alertId: string; onRefresh: () => void }) {
  const [reason, setReason] = useState('');
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleVerify = async () => {
    setLoading(true);
    try {
      await adminFetch(`/api/v1/moderation/${alertId}/verify`, {
        method: 'POST',
        body: { reason },
      });
      setReason('');
      setOpen(false);
      onRefresh();
    } catch {}
    setLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => setOpen(o)}>
      <DialogTrigger
        render={
          <Button
            size="sm"
            variant="outline"
            className="text-green-500 border-green-500/30 hover:bg-green-500/10"
          />
        }
      >
        <CheckCircle className="h-4 w-4 mr-1" /> Vérifier
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Vérifier cette alerte</DialogTitle>
        </DialogHeader>
        <Textarea
          placeholder="Raison (optionnel)..."
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={3}
        />
        <Button
          onClick={handleVerify}
          disabled={loading}
          className="bg-green-600 hover:bg-green-700"
        >
          {loading ? 'En cours...' : 'Confirmer'}
        </Button>
      </DialogContent>
    </Dialog>
  );
}

function RejectDialog({ alertId, onRefresh }: { alertId: string; onRefresh: () => void }) {
  const [reason, setReason] = useState('');
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleReject = async () => {
    setLoading(true);
    try {
      await adminFetch(`/api/v1/moderation/${alertId}/reject`, {
        method: 'POST',
        body: { reason },
      });
      setReason('');
      setOpen(false);
      onRefresh();
    } catch {}
    setLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => setOpen(o)}>
      <DialogTrigger
        render={
          <Button
            size="sm"
            variant="outline"
            className="text-red-500 border-red-500/30 hover:bg-red-500/10"
          />
        }
      >
        <XCircle className="h-4 w-4 mr-1" /> Rejeter
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rejeter cette alerte</DialogTitle>
        </DialogHeader>
        <Textarea
          placeholder="Raison du rejet..."
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={3}
        />
        <Button onClick={handleReject} disabled={loading} variant="destructive">
          {loading ? 'En cours...' : 'Rejeter'}
        </Button>
      </DialogContent>
    </Dialog>
  );
}

export function AlertTable({ alerts, categories, onRefresh }: Props) {
  const getCategoryName = (id: number) => {
    const cat = categories.find((c) => c.id === id);
    return cat ? cat.name_fr : `#${id}`;
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}min`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h`;
    return `${Math.floor(hours / 24)}j`;
  };

  if (alerts.length === 0) {
    return (
      <div className="py-12 text-center text-muted-foreground">
        Aucune alerte à afficher.
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Catégorie</TableHead>
          <TableHead>Titre</TableHead>
          <TableHead>Sévérité</TableHead>
          <TableHead>Statut</TableHead>
          <TableHead>Score</TableHead>
          <TableHead>Source</TableHead>
          <TableHead>Date</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {alerts.map((alert) => (
          <TableRow key={alert.id}>
            <TableCell className="font-medium">
              {getCategoryName(alert.category_id)}
            </TableCell>
            <TableCell className="max-w-[200px] truncate">{alert.title}</TableCell>
            <TableCell>
              <Badge className={`${severityColors[alert.severity]} text-xs`}>
                {alert.severity}
              </Badge>
            </TableCell>
            <TableCell>
              <Badge variant={alert.status === 'unverified' ? 'outline' : 'secondary'}>
                {statusLabels[alert.status] ?? alert.status}
              </Badge>
            </TableCell>
            <TableCell>{alert.credibility_score}</TableCell>
            <TableCell>
              <Badge variant="outline" className="text-xs">
                {alert.source}
              </Badge>
            </TableCell>
            <TableCell className="text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {timeAgo(alert.created_at)}
              </span>
            </TableCell>
            <TableCell className="text-right">
              {alert.status === 'unverified' && (
                <div className="flex gap-2 justify-end">
                  <VerifyDialog alertId={alert.id} onRefresh={onRefresh} />
                  <RejectDialog alertId={alert.id} onRefresh={onRefresh} />
                </div>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
