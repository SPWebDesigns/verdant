export function GridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4" aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }, (_, i) => (
        <div key={i}>
          <div className="aspect-square animate-pulse rounded-2xl bg-ink/5" />
          <div className="mt-3 h-4 w-2/3 animate-pulse rounded bg-ink/5" />
          <div className="mt-2 h-3 w-1/3 animate-pulse rounded bg-ink/5" />
        </div>
      ))}
    </div>
  );
}
