import Form from 'next/form';

export function SearchBox({ compact = false, defaultValue }: { compact?: boolean; defaultValue?: string }) {
  return (
    <Form action="/search" role="search" className="relative">
      <svg viewBox="0 0 24 24" className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-moss-700" fill="currentColor" aria-hidden>
        <path d="M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8L12 2Zm6 12 .9 2.1L21 17l-2.1.9L18 20l-.9-2.1L15 17l2.1-.9L18 14Z" />
      </svg>
      <input
        name="q"
        type="search"
        required
        defaultValue={defaultValue}
        aria-label="Search the shop"
        placeholder={compact ? 'Ask for a plant…' : 'Try “pet safe plant for a dark bathroom under $40”'}
        className={`field rounded-full pl-10 ${compact ? 'py-2' : 'py-4 pr-28 text-base shadow-sm'}`}
      />
      {!compact && (
        <button type="submit" className="btn-primary absolute top-1/2 right-2 -translate-y-1/2 py-2">
          Search
        </button>
      )}
    </Form>
  );
}
