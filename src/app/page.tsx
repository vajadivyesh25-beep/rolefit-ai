import Link from 'next/link';
import { AppHeader } from '@/components/AppHeader';
import { LandingDemo } from '@/components/LandingDemo';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export default async function LandingPage() {
  let userEmail: string | null = null;
  let userName: string | null = null;

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      userEmail = user.email ?? null;
      userName = (user.user_metadata?.full_name as string | undefined) ?? null;
    }
  } catch {
    // Allow landing page to render even if env vars are missing
  }

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader userEmail={userEmail} userName={userName} mode="public" />

      <main className="flex-1">
        <LandingDemo isSignedIn={Boolean(userEmail)} />

        {/* How It Works */}
        <section
          id="how-it-works"
          className="border-t border-outline-variant bg-surface-container-low py-14 md:py-20"
        >
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col gap-gutter-xl">
            <div className="flex flex-col gap-2 max-w-2xl">
              <span className="font-mono text-mono-sm text-on-surface-variant uppercase">
                How it works
              </span>
              <h2 className="font-headline text-headline-lg text-on-surface">
                Three calm steps to interview readiness
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
              <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg editorial-shadow flex flex-col gap-2">
                <span className="font-mono text-mono-sm text-primary">01 · CALIBRATE</span>
                <h3 className="font-title text-title-lg text-on-surface">
                  Paste JD &amp; upload resume
                </h3>
                <p className="font-body text-body-md text-on-surface-variant">
                  Drop in any target role description alongside a pasted or uploaded `.txt` / `.md`
                  resume. Raw text stays private to your account.
                </p>
              </article>

              <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg editorial-shadow flex flex-col gap-2">
                <span className="font-mono text-mono-sm text-primary">02 · REWRITE</span>
                <h3 className="font-title text-title-lg text-on-surface">
                  Upgrade weak bullets
                </h3>
                <p className="font-body text-body-md text-on-surface-variant">
                  Inspect matched vs. missing signals and copy 3 quantified Before/After bullet
                  rewrites tailored directly to the hiring rubric.
                </p>
              </article>

              <article className="bg-surface-container border border-outline-variant rounded-md p-gutter-lg editorial-shadow flex flex-col gap-2">
                <span className="font-mono text-mono-sm text-primary">03 · PREPARE &amp; SHARE</span>
                <h3 className="font-title text-title-lg text-on-surface">
                  Practice &amp; publish safely
                </h3>
                <p className="font-body text-body-md text-on-surface-variant">
                  Drill 5 targeted interview questions, then toggle any calibration to Public Sheet
                  to share `/r/[id]` without exposing your raw resume.
                </p>
              </article>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-gutter-md bg-surface-container border border-outline-variant rounded-md p-gutter-lg editorial-shadow">
              <div className="flex flex-col gap-1">
                <h3 className="font-title text-title-lg text-on-surface">
                  Ready to calibrate your next role?
                </h3>
                <p className="font-body text-body-md text-on-surface-variant">
                  Private by default. Protected by Supabase Row Level Security.
                </p>
              </div>
              <Link
                href={userEmail ? '/dashboard' : '/signup'}
                className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-primary text-on-primary font-label text-label-lg hover:opacity-90 active:scale-95 transition-all min-h-[44px]"
              >
                {userEmail ? 'Go to Dashboard' : 'Create Free Workspace'}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-outline-variant bg-surface">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="font-mono text-mono-sm text-on-surface-variant">
            RoleFit AI · Precision Career Calibration
          </span>
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="font-label text-label-sm text-on-surface-variant hover:text-on-surface"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="font-label text-label-sm text-on-surface-variant hover:text-on-surface"
            >
              Sign up
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
