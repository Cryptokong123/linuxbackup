"use client";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Shield, LogOut, User, ChevronDown } from "lucide-react";
import { useState } from "react";

export function Navbar() {
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);

  return (
    <nav className="border-b border-white/5 bg-background/60 backdrop-blur-xl sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Shield className="text-gold" size={24} />
          <span className="font-display font-bold text-xl text-gold">RaidArmory</span>
        </Link>

        <div className="flex items-center gap-4">
          <Link href="/champions" className="text-gray-400 hover:text-white transition-colors text-sm">
            Champions
          </Link>
          <Link href="/simulator" className="text-gray-400 hover:text-white transition-colors text-sm">
            Simulator
          </Link>

          {session ? (
            <div className="relative">
              <button
                onClick={() => setOpen(!open)}
                className="flex items-center gap-2 text-sm text-gray-300 hover:text-white transition-colors"
              >
                <User size={16} />
                {session.user.username}
                <ChevronDown size={14} />
              </button>
              {open && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-surface border border-border rounded-lg shadow-xl py-1 z-50">
                  <Link
                    href="/dashboard"
                    className="block px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-surface-2 transition-colors"
                    onClick={() => setOpen(false)}
                  >
                    Dashboard
                  </Link>
                  <Link
                    href={`/u/${session.user.username}`}
                    className="block px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-surface-2 transition-colors"
                    onClick={() => setOpen(false)}
                  >
                    My Armory
                  </Link>
                  <hr className="border-border my-1" />
                  <button
                    onClick={() => signOut({ callbackUrl: "/" })}
                    className="w-full text-left px-4 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-surface-2 transition-colors flex items-center gap-2"
                  >
                    <LogOut size={14} />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login" className="text-sm text-gray-400 hover:text-white transition-colors">
                Login
              </Link>
              <Link href="/register" className="btn-gold text-sm py-1.5 px-4">
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
