'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/', label: 'Dashboard', icon: '📊' },
  { href: '/products', label: 'Productos', icon: '📦' },
  { href: '/upload', label: 'Subir PDF', icon: '📄' },
  { href: '/settings', label: 'Configuración', icon: '⚙️' },
];

export default function Nav() {
  const pathname = usePathname();

  return (
    <nav className="w-56 bg-gray-900 text-white min-h-screen p-4 flex flex-col gap-1">
      <div className="text-xl font-bold mb-6 px-3">Netto Sheet</div>
      {links.map(link => {
        const active = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
              active
                ? 'bg-blue-600 text-white'
                : 'text-gray-300 hover:bg-gray-800 hover:text-white'
            }`}
          >
            <span>{link.icon}</span>
            <span>{link.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
