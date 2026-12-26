import Link from 'next/link';

export function Breadcrumbs({ items }: { items: { name: string; href: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs font-semibold text-fg-subtle">
      {items.map((item, idx) => {
        const last = idx === items.length - 1;
        return (
          <span key={item.href} className="inline-flex items-center gap-2">
            {idx > 0 && <span aria-hidden="true">/</span>}
            {last ? (
              <span className="text-fg" aria-current="page">
                {item.name}
              </span>
            ) : (
              <Link href={item.href} className="hover:text-primary">
                {item.name}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
