'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Recycle, LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

const navItems = [
  { href: '/portal', label: 'Dashboard' },
  { href: '/portal/collections', label: 'My Collections' },
  { href: '/portal/documents', label: 'My Documents' },
]

export function PortalNav({ companyName }: { companyName: string }) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <header className="bg-[#1e3a5f] text-white">
      <div className="max-w-5xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <Recycle className="h-6 w-6 text-green-400" />
            <div>
              <span className="font-semibold text-sm">WEEE Tracker</span>
              <span className="text-white/40 mx-2">·</span>
              <span className="text-white/70 text-sm">{companyName}</span>
            </div>
          </div>
          <nav className="flex items-center gap-1">
            {navItems.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  'px-3 py-1.5 rounded-md text-sm transition-colors',
                  pathname === href || (href !== '/portal' && pathname.startsWith(href))
                    ? 'bg-white/20 text-white'
                    : 'text-white/70 hover:text-white hover:bg-white/10'
                )}
              >
                {label}
              </Link>
            ))}
            <button
              onClick={handleSignOut}
              className="ml-2 p-1.5 rounded-md text-white/70 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </nav>
        </div>
      </div>
    </header>
  )
}
