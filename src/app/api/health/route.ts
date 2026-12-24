import { NextResponse } from 'next/server';
import { getActiveLlmEngine } from '@/lib/analyzer';

export const dynamic = 'force-dynamic';

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  let supabaseStatus: 'configured' | 'reachable' | 'unreachable' | 'missing_env' = 'missing_env';

  if (supabaseUrl && supabaseKey) {
    supabaseStatus = 'configured';
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(`${supabaseUrl}/auth/v1/health`, {
        headers: { apikey: supabaseKey },
        signal: controller.signal,
        cache: 'no-store',
      });
      clearTimeout(timeout);
      supabaseStatus = res.ok ? 'reachable' : 'unreachable';
    } catch {
      supabaseStatus = 'unreachable';
    }
  }

  const engine = getActiveLlmEngine();

  return NextResponse.json({
    ok: supabaseStatus === 'reachable',
    timestamp: new Date().toISOString(),
    supabase: supabaseStatus,
    llm: engine === 'local-heuristic' ? 'fallback' : engine,
  });
}
