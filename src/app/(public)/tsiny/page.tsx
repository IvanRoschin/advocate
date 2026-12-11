import Link from 'next/link';

import { servicePublicActions } from '@/app/actions/service.actions';
import { Breadcrumbs } from '@/app/components';
import Footer from '@/app/components/footer/Footer';
import {
  eyebrowClassName,
  panelClassName,
  sectionTitleClassName,
} from '@/app/(public)/contact/_components/contact.styles';
import { baseUrl, getRouteUrl, routes } from '@/app/config/routes';
import {
  formatServicePrice,
  getServicePrice,
  SERVICE_PRICES,
} from '@/app/config/servicePrices';
import { buildBreadcrumbJsonLd } from '@/app/helpers/breadcrumbJsonLd';
import { generateMetadata as buildMetadata } from '@/app/helpers/generateMetadata';
import { contact, pricesPage } from '@/app/resources';
import { Header, ScrollToTopButton, Socials } from '@/components';

import type { Metadata } from 'next';

export const metadata: Metadata = buildMetadata({
  title: pricesPage.seo.title,
  description: pricesPage.seo.description,
  path: pricesPage.path,
  imageUrl: '/images/ivan_roschin.webp',
});

export const dynamic = 'force-dynamic';

const abs = (path: string) => new URL(path, baseUrl).toString();

export default async function PricesPage() {
  // Назви послуг — з БД (як на сторінках послуг); при помилці — fallback.
  let titles: Record<string, string> = {};
  try {
    const res = await servicePublicActions.list({ limit: 100 });
    titles = Object.fromEntries(res.items.map(s => [s.slug, s.title]));
  } catch {
    titles = {};
  }

  const groups = pricesPage.groups.map(group => ({
    ...group,
    rows: group.items
      .map(item => {
        const price = getServicePrice(item.slug);
        if (!price) return null;
        return {
          slug: item.slug,
          title: titles[item.slug] ?? item.fallbackTitle,
          price,
          href: `${routes.public.services}/${item.slug}`,
        };
      })
      .filter(Boolean) as {
      slug: string;
      title: string;
      price: NonNullable<ReturnType<typeof getServicePrice>>;
      href: string;
    }[],
  }));

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'OfferCatalog',
      name: pricesPage.hero.title,
      url: abs(pricesPage.path),
      itemListElement: groups.flatMap(g =>
        g.rows.map(r => ({
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: r.title,
            url: abs(r.href),
          },
          priceSpecification: {
            '@type': 'PriceSpecification',
            price: r.price.from,
            minPrice: r.price.from,
            priceCurrency: 'UAH',
          },
        }))
      ),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: pricesPage.faq.map(f => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    },
    buildBreadcrumbJsonLd([{ name: 'Ціни', path: pricesPage.path }]),
  ];

  const phoneHref = `tel:${contact.phonePretty.replaceAll(' ', '')}`;

  return (
    <main className="bg-background text-foreground min-h-screen">
      <Socials />
      <Header />
      {jsonLd.map((item, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(item) }}
        />
      ))}

      <section className="container py-10 lg:py-16">
        <Breadcrumbs />
        <p className={`${eyebrowClassName} mt-6`}>{pricesPage.hero.eyebrow}</p>
        <h1 className="title-app text-accent mt-3 max-w-4xl text-4xl font-semibold tracking-tight lg:text-6xl">
          {pricesPage.hero.title}
        </h1>
        <p className="text-app mt-6 max-w-3xl text-base leading-7 lg:text-lg">
          {pricesPage.hero.lead}
        </p>
      </section>

      <section className="container pb-12 lg:pb-16">
        <div className="grid gap-6 lg:grid-cols-2">
          {groups.map(group => (
            <div key={group.id} className={`${panelClassName} p-6 lg:p-8`}>
              <h2 className={`${sectionTitleClassName} mt-0`}>{group.title}</h2>
              <ul className="divide-border mt-4 divide-y">
                {group.rows.map(row => (
                  <li
                    key={row.slug}
                    className="flex flex-col gap-1 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6"
                  >
                    <div className="min-w-0">
                      <Link
                        href={row.href}
                        className="text-app hover:text-accent font-semibold underline-offset-4 hover:underline"
                      >
                        {row.title}
                      </Link>
                      {row.price.note && (
                        <p className="text-muted-foreground mt-1 text-sm">
                          {row.price.note}
                        </p>
                      )}
                    </div>
                    <p className="text-accent shrink-0 font-semibold whitespace-nowrap">
                      {formatServicePrice(row.price)}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="text-muted-foreground mt-6 text-sm">
          Ціни вказано без судового збору та інших обовʼязкових платежів. Усього
          послуг у прайсі: {Object.keys(SERVICE_PRICES).length}. Повний перелік
          — на сторінці{' '}
          <Link href={routes.public.services} className="text-accent underline">
            «Послуги»
          </Link>
          .
        </p>
      </section>

      <section className="container pb-12 lg:pb-16">
        <h2 className={sectionTitleClassName}>Питання про вартість</h2>
        <div className="mt-6 max-w-4xl space-y-4">
          {pricesPage.faq.map(item => (
            <details key={item.question} className={`${panelClassName} group`}>
              <summary className="text-app hover:text-accent flex cursor-pointer list-none items-center justify-between px-5 py-4 font-semibold [&::-webkit-details-marker]:hidden">
                {item.question}
                <span
                  aria-hidden
                  className="text-accent ml-3 transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="text-app px-5 pb-4 text-sm leading-6 md:text-base">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      <section className="container pb-16 lg:pb-24">
        <div className={`${panelClassName} p-6 lg:p-10`}>
          <h2 className={`${sectionTitleClassName} mt-0`}>
            {pricesPage.cta.title}
          </h2>
          <p className="text-app mt-3 max-w-2xl">{pricesPage.cta.text}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              href={getRouteUrl('order')}
              className="bg-accent inline-flex min-h-12 items-center justify-center rounded-xl px-6 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
            >
              {pricesPage.cta.primary}
            </Link>
            <a
              href={phoneHref}
              className="border-border text-accent hover:bg-muted inline-flex min-h-12 items-center justify-center rounded-xl border px-6 py-3 text-sm font-semibold transition-colors"
            >
              {pricesPage.cta.secondary}
            </a>
          </div>
        </div>
      </section>
      <Footer />
      <ScrollToTopButton />
    </main>
  );
}
