import { getServicePrice } from '@/app/config/servicePrices';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { articlePublicActions } from '@/app/actions/article.actions';
import { pageSettingsActions } from '@/app/actions/page-settings.actions';
import { reviewPublicActions } from '@/app/actions/review.actions';
import { servicePublicActions } from '@/app/actions/service.actions';
import { baseUrl } from '@/app/config/routes';
import { generateMetadata as buildMetadata } from '@/app/helpers/generateMetadata';
import { buildBreadcrumbJsonLd } from '@/app/helpers/breadcrumbJsonLd';
import { buildDescription, fitTitle } from '@/app/helpers/seoText';
import { LayoutNode, renderLayout } from '@/app/lib/layouts/renderLayout';
import { NotFoundError } from '@/app/lib/server/errors';
import { ServiceSectionKey } from '@/app/types';

import LazyReviewForm from './_components/LazyReviewForm';
import {
  SERVICE_SECTIONS,
  ServiceSectionProps,
} from './_components/service.sections';

type ServicePageProps = {
  params: Promise<{ slug: string }>;
};

/**
 * null — послуги немає (404). Збій бази прокидаємо далі: він має дати 5xx,
 * інакше Google вважатиме живі сторінки видаленими.
 */
async function findService(slug: string) {
  try {
    return await servicePublicActions.findPublishedBySlug({ slug });
  } catch (error) {
    if (error instanceof NotFoundError) return null;
    throw error;
  }
}

const SERVICE_TITLE_SUFFIX = ' — адвокат у Києві';

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;

  const service = await findService(slug);

  if (!service) return { title: 'Сторінку не знайдено | Іван Рощин' };

  // seoTitle з адмінки — як є; автоматичний — з брендом, лише якщо вміщається.
  const title =
    service.seoTitle?.trim() || fitTitle(service.title, SERVICE_TITLE_SUFFIX);
  const description = buildDescription(service.seoDescription, service.summary);

  return buildMetadata({
    title,
    description,
    path: `/services/${service.slug}`,
    imageUrl: service.src?.[0] ?? '/images/ivan_roschin.webp',
    imageAlt: service.title,
  });
}

function buildServiceJsonLd(service: {
  slug: string;
  title: string;
  summary?: string;
  seoDescription?: string;
}) {
  const url = new URL(`/services/${service.slug}`, baseUrl).toString();
  const price = getServicePrice(service.slug);
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    description: service.seoDescription || service.summary || undefined,
    url,
    serviceType: service.title,
    areaServed: [
      { '@type': 'City', name: 'Київ' },
      { '@type': 'Country', name: 'Україна' },
    ],
    provider: {
      '@type': 'Attorney',
      name: 'Адвокат Іван Рощин',
      url: baseUrl,
    },
    ...(price
      ? {
          offers: {
            '@type': 'Offer',
            url,
            priceCurrency: 'UAH',
            priceSpecification: {
              '@type': 'PriceSpecification',
              minPrice: price.from,
              priceCurrency: 'UAH',
              ...(price.unit ? { unitText: price.unit } : {}),
            },
          },
        }
      : {}),
  };
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { slug } = await params;

  const service = await findService(slug);

  if (!service) {
    notFound();
  }

  const [articles, reviews, rawLayout] = await Promise.all([
    // Раніше: list({ categorySlug: slug }) — категорії зі slug послуги не
    // існує, тож після фіксу «невідома категорія → порожньо» блок статей
    // на послугах зник. Тепер — статті, привʼязані до послуги (+ свіжі).
    articlePublicActions.forService({ serviceId: service.id, limit: 6 }),

    reviewPublicActions.list({
      targetType: 'service',
      targetId: service.id,
    }),

    pageSettingsActions.getLayout('service'),
  ]);

  const layout = (rawLayout ?? []) as readonly LayoutNode<ServiceSectionKey>[];

  const sectionProps: ServiceSectionProps = {
    service,
    articles,
    reviews: reviews.items,
    reviewForm: <LazyReviewForm targetType="service" targetId={service.id} />,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildServiceJsonLd(service)),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            buildBreadcrumbJsonLd([
              { name: 'Послуги', path: '/services' },
              { name: service.title, path: `/services/${service.slug}` },
            ])
          ),
        }}
      />
      <main className="bg-background text-foreground min-h-screen">
        {renderLayout<ServiceSectionKey, ServiceSectionProps>({
          layout,
          sections: SERVICE_SECTIONS,
          sectionProps,
        })}
      </main>
    </>
  );
}
