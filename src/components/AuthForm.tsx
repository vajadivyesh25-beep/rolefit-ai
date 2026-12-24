'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

interface AuthFormProps {
  mode: 'login' | 'signup';
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawNext = searchParams.get('next') ?? '/dashboard';
  const nextPath = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/dashboard';
  const urlError = searchParams.get('error');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    urlError === 'auth_callback_failed'
      ? 'Sign-in confirmation link expired or was invalid. Please try again.'
      : null
  );
  const [notice, setNotice] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setNotice(null);

    if (!email.trim() || !password) {
      setErrorMessage('Enter both your email address and password.');
      return;
    }

    if (mode === 'signup' && password.length < 8) {
      setErrorMessage('Choose a password with at least 8 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createSupabaseBrowserClient();

      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) {
          setErrorMessage(error.message);
          return;
        }

        router.push(nextPath);
        router.refresh();
      } else {
        const siteUrl =
          typeof window !== 'undefined'
            ? window.location.origin
            : process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${siteUrl}/auth/callback?next=/dashboard`,
            data: fullName.trim() ? { full_name: fullName.trim() } : undefined,
          },
        });

        if (error) {
          setErrorMessage(error.message);
          return;
        }

        if (data.session) {
          router.push('/dashboard');
          router.refresh();
        } else {
          setNotice(
            'Account created. Check your inbox to confirm your email address, then sign in.'
          );
        }
      }
    } catch {
      setErrorMessage('Unable to connect to authentication service. Check your environment config.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-md bg-surface-container border border-outline-variant rounded-md p-gutter-lg md:p-gutter-xl editorial-shadow flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-1">
        <span className="font-mono text-mono-sm text-on-surface-variant uppercase">
          {mode === 'login' ? 'Welcome Back' : 'Create Workspace'}
        </span>
        <h1 className="font-headline text-headline-md text-on-surface">
          {mode === 'login' ? 'Sign in to RoleFit AI' : 'Start calibrating your resume'}
        </h1>
        <p className="font-body text-body-md text-on-surface-variant">
          {mode === 'login'
            ? 'Access your saved analyses, rewrites, and shareable public reports.'
            : 'Save history privately and publish read-only report sheets whenever you choose.'}
        </p>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-sm bg-error-container border border-error/30 px-3.5 py-2.5 font-body text-body-md text-on-error-container"
        >
          {errorMessage}
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="rounded-sm bg-success-container border border-success/30 px-3.5 py-2.5 font-body text-body-md text-on-success-container"
        >
          {notice}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
        {mode === 'signup' && (
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-on-surface">Full Name</span>
            <input
              type="text"
              name="fullName"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Alex Lin"
              className="w-full rounded bg-surface-container-lowest recessed-well border border-outline-variant px-3.5 py-2.5 font-body text-base sm:text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none min-h-[44px]"
            />
          </label>
        )}

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-lg text-on-surface">Email</span>
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded bg-surface-container-lowest recessed-well border border-outline-variant px-3.5 py-2.5 font-body text-base sm:text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none min-h-[44px]"
          />
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-lg text-on-surface">Password</span>
          <input
            type="password"
            name="password"
            required
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={mode === 'login' ? 'Enter password' : 'At least 8 characters'}
            className="w-full rounded bg-surface-container-lowest recessed-well border border-outline-variant px-3.5 py-2.5 font-body text-base sm:text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none min-h-[44px]"
          />
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:opacity-90 active:scale-95 transition-all duration-state-change min-h-[44px] disabled:opacity-60 mt-1"
        >
          {submitting
            ? mode === 'login'
              ? 'Signing in…'
              : 'Creating account…'
            : mode === 'login'
              ? 'Sign in'
              : 'Create Account'}
        </button>
      </form>

      <p className="font-body text-body-md text-on-surface-variant text-center">
        {mode === 'login' ? (
          <>
            New to RoleFit AI?{' '}
            <Link href="/signup" className="font-label text-primary hover:underline">
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already have an account?{' '}
            <Link href="/login" className="font-label text-primary hover:underline">
              Sign in
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
