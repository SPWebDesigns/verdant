'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useTransition } from 'react';
import { SORTS, type Sort } from '@/lib/filters';

export function SortSelect({ value }: { value: Sort }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();

  return (
    <label className="flex items-center gap-2 text-sm text-ink/60">
      Sort
      <select
        className="field w-auto py-1.5"
        value={value}
        data-pending={pending || undefined}
        onChange={(e) => {
          const next = new URLSearchParams(params);
          if (e.target.value === 'featured') next.delete('sort');
          else next.set('sort', e.target.value);
          startTransition(() => router.push(`${pathname}?${next}`, { scroll: false }));
        }}
      >
        {Object.entries(SORTS).map(([k, label]) => (
          <option key={k} value={k}>{label}</option>
        ))}
      </select>
    </label>
  );
}
