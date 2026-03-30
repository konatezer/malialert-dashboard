'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Plus } from 'lucide-react';
import { adminFetch } from '@/lib/api';

type Props = {
  onCreated: () => void;
};

export function CategoryForm({ onCreated }: Props) {
  const [open, setOpen] = useState(false);
  const [nameFr, setNameFr] = useState('');
  const [nameBm, setNameBm] = useState('');
  const [icon, setIcon] = useState('alert');
  const [color, setColor] = useState('#FD7E14');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const resetForm = () => {
    setNameFr('');
    setNameBm('');
    setIcon('alert');
    setColor('#FD7E14');
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await adminFetch('/api/v1/categories/', {
        method: 'POST',
        body: { name_fr: nameFr, name_bm: nameBm, icon, color },
      });
      resetForm();
      setOpen(false);
      onCreated();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la création');
    }
    setLoading(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) resetForm();
      }}
    >
      <DialogTrigger render={<Button />}>
        <Plus className="h-4 w-4 mr-2" /> Nouvelle catégorie
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Ajouter une catégorie</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name_fr">Nom (Français)</Label>
            <Input
              id="name_fr"
              value={nameFr}
              onChange={(e) => setNameFr(e.target.value)}
              placeholder="Ex: Attaque armée"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="name_bm">Nom (Bambara)</Label>
            <Input
              id="name_bm"
              value={nameBm}
              onChange={(e) => setNameBm(e.target.value)}
              placeholder="Ex: Kɛlɛ ni marifasɛbɛn"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="icon">Icône</Label>
              <Input
                id="icon"
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                placeholder="alert"
              />
            </div>
            <div className="space-y-2">
              <Label>Couleur</Label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="h-10 w-12 cursor-pointer rounded border border-border bg-transparent p-1"
                />
                <Input
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="flex-1"
                  placeholder="#FD7E14"
                />
              </div>
            </div>
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Création...' : 'Créer'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
