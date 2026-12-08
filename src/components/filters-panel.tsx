import Link from 'next/link';
import { CATEGORIES } from '@/db/catalog-data';
import { filtersToSearchParams, type Filters } from '@/lib/filters';

const GROUPS = [
  { key: 'category', label: 'Category', options: CATEGORIES.map((c) => [c, c] as const) },
  { key: 'light', label: 'Light', options: [['low', 'Low light'], ['medium', 'Medium light'], ['bright', 'Bright light']] as const },
  { key: 'care', label: 'Care level', options: [['easy', 'Easy'], ['moderate', 'Moderate'], ['expert', 'Expert']] as const },
] as const;

const PRICES = [
  { label: 'Under $20', maxPrice: 20 },
  { label: '$20 – $40', minPrice: 20, maxPrice: 40 },
  { label: 'Over $40', minPrice: 40 },
];

/** Filters are plain links: shareable URLs, back-button friendly, no client JS. */
export function FiltersPanel({ filters, basePath = '/shop' }: { filters: Filters; basePath?: string }) {
  const href = (patch: Partial<Filters>) => {
    const qs = filtersToSearchParams({ ...filters, ...patch }).toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };
  const linkClass = (active: boolean) =>
    `block rounded-lg px-2.5 py-1.5 text-sm ${active ? 'bg-moss-100 font-medium text-moss-900' : 'text-ink/70 hover:bg-ink/5'}`;

  return (
    <nav aria-label="Filters" className="space-y-7">
      {GROUPS.map((g) => (
        <div key={g.key}>
          <p className="mb-2 text-xs font-semibold tracking-wide text-ink/50 uppercase">{g.label}</p>
          <ul className="space-y-0.5">
            {g.options.map(([value, label]) => {
              const active = filters[g.key] === value;
              return (
                <li key={value}>
                  <Link href={href({ [g.key]: active ? undefined : value })} className={linkClass(active)} aria-current={active ? 'true' : undefined}>
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      <div>
        <p className="mb-2 text-xs font-semibold tracking-wide text-ink/50 uppercase">Price</p>
        <ul className="space-y-0.5">
          {PRICES.map((p) => {
            const active = filters.minPrice === p.minPrice && filters.maxPrice === p.maxPrice;
            return (
              <li key={p.label}>
                <Link
                  href={href(active ? { minPrice: undefined, maxPrice: undefined } : { minPrice: p.minPrice, maxPrice: p.maxPrice })}
                  className={linkClass(active)}
                  aria-current={active ? 'true' : undefined}
                >
                  {p.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      <Link href={href({ petSafe: filters.petSafe ? undefined : true })} className={linkClass(!!filters.petSafe)} aria-current={filters.petSafe ? 'true' : undefined}>
        🐾 Pet safe only
      </Link>
    </nav>
  );
}
