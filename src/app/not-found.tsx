import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container-page py-24 text-center">
      <p className="font-display text-6xl text-moss-900">404</p>
      <p className="mt-3 text-ink/65">This page has wilted. Let’s get you back to the plants.</p>
      <Link href="/shop" className="btn-primary mt-6">Browse the shop</Link>
    </div>
  );
}
