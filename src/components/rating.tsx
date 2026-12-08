export function Rating({ value, count, className = '' }: { value: number; count: number; className?: string }) {
  return (
    <p className={`flex items-center gap-1.5 text-xs text-ink/55 ${className}`}>
      <span className="relative inline-block text-sm leading-none tracking-[2px]" aria-hidden>
        <span className="text-ink/15">★★★★★</span>
        <span className="absolute inset-0 overflow-hidden text-amber-500" style={{ width: `${(value / 5) * 100}%` }}>
          ★★★★★
        </span>
      </span>
      <span>
        <span className="sr-only">Rated </span>
        {value.toFixed(1)} <span className="sr-only">out of 5, </span>({count})
      </span>
    </p>
  );
}
