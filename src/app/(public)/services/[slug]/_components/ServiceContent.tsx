import ArticleContent from '@/app/(public)/blog/[slug]/_components/ArticleContent';
import type { ServicePublicPageDto } from '@/app/types';

type Props = { service: ServicePublicPageDto };

/**
 * Розгорнутий опис послуги (SEO-текст з адмінки). Рендериться на сервері —
 * весь текст одразу в HTML. Порожній — секція не виводиться.
 */
export default function ServiceContent({ service }: Props) {
  const content = service.sections?.content;
  if (!content?.html?.trim()) return null;

  return (
    <section aria-labelledby={content.title ? 'service-content' : undefined}>
      {content.title && (
        <h2
          id="service-content"
          className="text-accent mb-6 text-2xl font-semibold lg:text-3xl"
        >
          {content.title}
        </h2>
      )}
      <ArticleContent html={content.html} />
    </section>
  );
}
