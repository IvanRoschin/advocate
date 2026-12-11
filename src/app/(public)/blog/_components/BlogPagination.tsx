import Link from 'next/link';

type Props = {
  page: number;
  totalPages: number;
  category?: string;
};

const href = (page: number, category?: string) => {
  const params = new URLSearchParams();
  if (category) params.set('category', category);
  if (page > 1) params.set('page', String(page));
  const qs = params.toString();
  return qs ? `/blog?${qs}` : '/blog';
};

/**
 * Звичайні посилання на сторінки блогу. Нескінченна прокрутка працює лише
 * з JS — Googlebot не прокручує, тож без цих посилань статті поза першою
 * сторінкою лишалися без жодного внутрішнього посилання.
 */
export function BlogPagination({ page, totalPages, category }: Props) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav
      aria-label="Сторінки блогу"
      className="mt-10 flex flex-wrap items-center justify-center gap-2 text-sm"
    >
      {page > 1 && (
        <Link
          href={href(page - 1, category)}
          rel="prev"
          className="border-border hover:border-accent rounded-lg border px-3 py-2"
        >
          ← Попередня
        </Link>
      )}
      {pages.map(p =>
        p === page ? (
          <span
            key={p}
            aria-current="page"
            className="bg-accent rounded-lg px-3 py-2 font-semibold text-white"
          >
            {p}
          </span>
        ) : (
          <Link
            key={p}
            href={href(p, category)}
            className="border-border hover:border-accent rounded-lg border px-3 py-2"
          >
            {p}
          </Link>
        )
      )}
      {page < totalPages && (
        <Link
          href={href(page + 1, category)}
          rel="next"
          className="border-border hover:border-accent rounded-lg border px-3 py-2"
        >
          Наступна →
        </Link>
      )}
    </nav>
  );
}
