'use client';

import { PublicPageError } from '../../_components/PublicPageError';

export default function ErrorPage({
  error,
}: {
  error: Error & { digest?: string };
}) {
  return (
    <PublicPageError error={error} backHref="/blog" backLabel="До блогу" />
  );
}
