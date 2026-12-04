export default function GlobalLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="h-8 w-48 animate-pulse rounded-xl bg-slate-200" />
      <div className="mt-4 h-4 w-80 animate-pulse rounded-lg bg-slate-200" />
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-44 animate-pulse rounded-[20px] border border-border bg-white"
          />
        ))}
      </div>
    </div>
  );
}
