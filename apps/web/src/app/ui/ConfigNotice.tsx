export function ConfigNotice() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-lg rounded-2xl border border-amber-200 bg-white p-6 shadow-sm">
        <h1 className="text-lg font-semibold text-slate-900">
          Supabase is not configured
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Copy <code className="rounded bg-slate-100 px-1">apps/web/.env.example</code>{' '}
          to <code className="rounded bg-slate-100 px-1">apps/web/.env</code> and
          set the following values from your Supabase project (Project Settings
          → API):
        </p>
        <pre className="mt-4 overflow-x-auto rounded-lg bg-slate-900 p-4 text-xs text-slate-100">
{`VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon-public-key>`}
        </pre>
        <p className="mt-4 text-sm text-slate-600">
          Then restart the dev server with{' '}
          <code className="rounded bg-slate-100 px-1">pnpm dev</code>.
        </p>
      </div>
    </div>
  )
}
