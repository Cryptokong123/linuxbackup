'use client';

import Link from 'next/link';

export function DashboardFooter() {
  const footerLinks = [
    { href: '/brokers', label: 'Broker Database' },
    { href: '/pricing', label: 'Pricing' },
    { href: '/terms', label: 'Terms of Service' },
    { href: '/privacy', label: 'Privacy Policy' },
  ];

  return (
    <footer className="bg-[#404040] border-t border-zinc-600/30 py-4">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center">
              <span className="text-white font-bold text-xs">R</span>
            </div>
            <Link href="/" className="text-sm font-semibold text-white hover:text-gray-300 transition-colors">
              Redactr
            </Link>
            <span className="text-gray-400 text-xs">© 2026</span>
          </div>

          {/* Links */}
          <nav className="flex flex-wrap justify-center md:justify-end gap-6">
            {footerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-gray-400 hover:text-white transition-colors text-xs"
                target="_blank"
                rel="noopener noreferrer"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}