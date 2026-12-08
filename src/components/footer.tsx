export function Footer() {
  return (
    <footer className="mt-24 border-t border-ink/10 bg-moss-900 text-moss-100">
      <div className="container-page grid gap-8 py-12 sm:grid-cols-3">
        <div>
          <p className="font-display text-2xl text-white">verdant</p>
          <p className="mt-2 max-w-xs text-sm text-moss-100/70">
            Healthy, hand-picked plants with a 30-day happiness guarantee.
          </p>
        </div>
        <ul className="space-y-2 text-sm text-moss-100/80">
          <li>Free standard shipping over $75</li>
          <li>Plants shipped in recyclable packaging</li>
          <li>Care guide with every order</li>
        </ul>
        <p className="text-sm text-moss-100/60 sm:text-right">
          Demo store · no real orders are fulfilled
        </p>
      </div>
    </footer>
  );
}
