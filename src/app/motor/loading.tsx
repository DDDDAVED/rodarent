export default function MotorCatalogLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="h-10 w-64 animate-pulse rounded-xl bg-slate-200" />
      <div className="mt-2 h-5 w-96 animate-pulse rounded-lg bg-slate-200" />
      <div className="mt-6 h-36 animate-pulse rounded-[20px] bg-white border border-border" />
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div
            key={idx}
            className="h-96 animate-pulse rounded-[20px] border border-border bg-white"
          />
        ))}
      </div>
    </div>
  );
}
