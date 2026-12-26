'use client';

import Link from 'next/link';
import { useEffect } from 'react';

type Props = {
  error: Error & { digest?: string };
  backHref: string;
  backLabel: string;
};

export function PublicPageError({ error, backHref, backLabel }: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="bg-background text-foreground min-h-screen">
      <div className="container py-16">
        <h1 className="text-2xl font-semibold sm:text-3xl">
          Не вдалося завантажити сторінку
        </h1>
        <p className="text-muted-foreground mt-4 max-w-xl text-base leading-7">
          Сталася тимчасова помилка. Спробуйте оновити сторінку за хвилину.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-6">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="border-accent text-accent min-h-11 cursor-pointer rounded-xl border px-5 py-2 font-semibold"
          >
            Оновити сторінку
          </button>
          <Link href={backHref} className="text-accent underline">
            {backLabel}
          </Link>
        </div>
      </div>
    </main>
  );
}
