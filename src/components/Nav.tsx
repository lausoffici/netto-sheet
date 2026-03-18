'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Package, Upload, Settings, PawPrint } from 'lucide-react';
import { cn } from '@/lib/utils';

const links = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/products', label: 'Productos', icon: Package },
  { href: '/upload', label: 'Subir PDF', icon: Upload },
  { href: '/settings', label: 'Configuración', icon: Settings },
];

export default function Nav() {
  const pathname = usePathname();

  return (
    <nav className="w-56 bg-slate-900 text-slate-100 min-h-screen flex flex-col">
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-slate-800">
        <PawPrint className="w-5 h-5 text-blue-400" />
        <span className="text-sm font-semibold tracking-wide">Netto Sheet</span>
      </div>

      <div className="flex flex-col gap-0.5 p-3 flex-1">
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors',
                active
                  ? 'bg-blue-600 text-white font-medium'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
