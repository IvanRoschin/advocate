'use client';

import { PublicPageError } from '../../_components/PublicPageError';

export default function ErrorPage({
  error,
}: {
  error: Error & { digest?: string };
}) {
  return (
    <PublicPageError
      error={error}
      backHref="/services"
      backLabel="Усі послуги"
    />
  );
}
