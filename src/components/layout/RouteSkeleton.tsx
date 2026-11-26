export function RouteSkeleton({ label = "Loading analysis..." }: { label?: string }) {
  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-6 py-8">
      <div className="space-y-3">
        <div className="h-4 w-48 animate-pulse rounded bg-zinc-800" />
        <div className="h-8 w-3/4 animate-pulse rounded bg-zinc-800" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-zinc-900" />
      </div>
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-6">
        <p className="font-mono text-xs text-zinc-400">{label}</p>
        <div className="mt-4 h-64 animate-pulse rounded-lg bg-zinc-950/70" />
      </div>
    </main>
  );
}
