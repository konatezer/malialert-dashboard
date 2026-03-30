'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Shield, AlertTriangle, Grid3X3, Users, BarChart3, Settings, LogOut } from 'lucide-react';
import { adminLogout } from '@/lib/auth';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/alerts', label: 'Modération', icon: AlertTriangle },
  { href: '/categories', label: 'Catégories', icon: Grid3X3 },
  { href: '/users', label: 'Utilisateurs', icon: Users },
  { href: '/stats', label: 'Statistiques', icon: BarChart3 },
  { href: '/settings', label: 'Paramètres', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-border bg-card">
      <div className="flex h-16 items-center gap-2 border-b border-border px-6">
        <Shield className="h-6 w-6 text-primary" />
        <span className="text-lg font-bold text-primary">MaliAlert</span>
        <span className="ml-1 text-xs text-muted-foreground">Admin</span>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors',
              pathname === item.href
                ? 'bg-primary/10 text-primary font-medium'
                : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="border-t border-border p-4">
        <button
          onClick={adminLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Déconnexion
        </button>
      </div>
    </aside>
  );
}
