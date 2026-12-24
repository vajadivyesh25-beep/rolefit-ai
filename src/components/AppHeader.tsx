'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

interface AppHeaderProps {
  userEmail?: string | null;
  userName?: string | null;
  mode?: 'workspace' | 'public';
}

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name?.trim() || email?.split('@')[0] || 'RF').replace(/[^a-zA-Z0-9\s]/g, ' ');
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase() || 'RF';
}

export function AppHeader({ userEmail, userName, mode = 'workspace' }: AppHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const isSignedIn = Boolean(userEmail);
  const displayName = userName?.trim() || userEmail?.split('@')[0] || 'Account';
  const initials = getInitials(userName, userEmail);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
      router.push('/login');
      router.refresh();
    } catch {
      setSigningOut(false);
    }
  }

  return (
    <header className="border-b border-outline-variant bg-surface/95 backdrop-blur sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl h-16 flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md md:gap-gutter-lg min-w-0">
          <Link
            href={isSignedIn ? '/dashboard' : '/'}
            className="flex items-center gap-gutter-sm shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded-sm"
          >
            <span className="w-7 h-7 rounded bg-surface-container-high border border-outline-variant flex items-center justify-center">
              <span className="w-2.5 h-2.5 rounded-full border-2 border-primary" />
            </span>
            <span className="font-headline text-title-lg text-on-surface tracking-tight">
              RoleFit AI
            </span>
          </Link>

          {mode === 'workspace' && isSignedIn ? (
            <nav aria-label="Workspace navigation" className="flex items-center gap-gutter-md">
              <Link
                href="/dashboard"
                aria-current={pathname === '/dashboard' ? 'page' : undefined}
                className={`font-label text-label-lg py-5 transition-colors duration-state-change whitespace-nowrap ${
                  pathname === '/dashboard'
                    ? 'text-primary border-b-2 border-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Analyzer
              </Link>
              <Link
                href="/history"
                aria-current={pathname === '/history' ? 'page' : undefined}
                className={`font-label text-label-lg py-5 transition-colors duration-state-change whitespace-nowrap ${
                  pathname === '/history'
                    ? 'text-primary border-b-2 border-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                History
              </Link>
            </nav>
          ) : (
            <nav aria-label="Public navigation" className="hidden sm:flex items-center gap-gutter-md">
              <Link
                href="/#demo"
                className="font-label text-label-lg text-on-surface-variant hover:text-on-surface py-5 transition-colors duration-state-change"
              >
                Live Demo
              </Link>
              <Link
                href="/#how-it-works"
                className="font-label text-label-lg text-on-surface-variant hover:text-on-surface py-5 transition-colors duration-state-change"
              >
                How it works
              </Link>
            </nav>
          )}
        </div>

        <div className="flex items-center gap-3 md:gap-gutter-md shrink-0">
          {isSignedIn ? (
            <>
              <div className="hidden sm:flex items-center gap-gutter-sm">
                <span className="w-7 h-7 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center font-mono text-mono-sm text-primary">
                  {initials}
                </span>
                <span className="font-label text-label-lg text-on-surface-variant max-w-[140px] truncate">
                  {displayName}
                </span>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                className="font-label text-label-sm text-on-surface-variant hover:text-on-surface transition-colors duration-state-change min-h-[36px] px-2 disabled:opacity-60"
              >
                {signingOut ? 'Signing out…' : 'Sign out'}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="font-label text-label-lg text-on-surface-variant hover:text-on-surface transition-colors duration-state-change px-2 py-2"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-primary text-on-primary font-label text-label-sm hover:opacity-90 active:scale-95 transition-all duration-state-change whitespace-nowrap"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
