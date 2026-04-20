'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function NavItem({ 
  href, 
  icon, 
  children,
  badge,
}: { 
  href: string; 
  icon: string; 
  children: React.ReactNode;
  badge?: number;
}) {
  const pathname = usePathname();
  const isActive = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
  
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
        isActive
          ? 'bg-blue-600 text-white'
          : 'text-gray-300 hover:bg-[#404040] hover:text-white'
      }`}
    >
      <span className="text-lg">{icon}</span>
      <span className="font-medium flex-1">{children}</span>
      {badge !== undefined && badge > 0 && (
        <span className="px-2 py-0.5 text-xs font-bold bg-red-500 text-white rounded-full">
          {badge > 99 ? '99+' : badge}
        </span>
      )}
    </Link>
  );
}
