import Link from 'next/link';
import { Suspense } from 'react';
import { getCart } from '@/lib/cart';
import { CATEGORIES } from '@/db/catalog-data';
import { SearchBox } from './search-box';

async function CartCount() {
  const { lines } = await getCart();
  const count = lines.reduce((n, l) => n + l.quantity, 0);
  return (
    <span
      data-testid="cart-count"
      className="grid size-5 place-items-center rounded-full bg-moss-900 text-[11px] font-semibold text-white tabular-nums"
    >
      {count}
    </span>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-ink/10 bg-paper/85 backdrop-blur">
      <div className="container-page flex h-16 items-center gap-6">
        <Link href="/" className="font-display text-2xl font-semibold tracking-tight text-moss-900">
          verdant
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-5 text-sm text-ink/70 lg:flex">
          <Link href="/shop" className="hover:text-ink">Shop all</Link>
          {CATEGORIES.map((c) => (
            <Link key={c} href={`/shop?category=${encodeURIComponent(c)}`} className="hover:text-ink">
              {c}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <div className="hidden w-72 md:block">
            <SearchBox compact />
          </div>
          <Link href="/cart" className="btn-outline px-3.5 py-2" aria-label="Cart">
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <path d="M5 7h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 7Z" />
              <path d="M9 7V6a3 3 0 0 1 6 0v1" />
            </svg>
            <Suspense fallback={<span className="size-5" />}>
              <CartCount />
            </Suspense>
          </Link>
        </div>
      </div>
    </header>
  );
}
