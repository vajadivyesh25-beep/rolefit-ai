import { Suspense } from 'react';
import { AppHeader } from '@/components/AppHeader';
import { AuthForm } from '@/components/AuthForm';

export default function SignupPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader mode="public" />
      <main className="flex-1 flex items-center justify-center px-gutter-md py-12">
        <Suspense
          fallback={
            <div className="w-full max-w-md h-96 rounded-md bg-surface-container border border-outline-variant animate-pulse" />
          }
        >
          <AuthForm mode="signup" />
        </Suspense>
      </main>
    </div>
  );
}
