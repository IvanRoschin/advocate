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
} from '@/app/config/servicePrices';
import { buildBreadcrumbJsonLd } from '@/app/helpers/breadcrumbJsonLd';
import { generateMetadata as buildMetadata } from '@/app/helpers/generateMetadata';
import { contact, irpinPage, person, pricesPage } from '@/app/resources';
import { Header, ScrollToTopButton, Socials } from '@/components';

import type { Metadata } from 'next';

export const metadata: Metadata = buildMetadata({
  title: irpinPage.seo.title,
  description: irpinPage.seo.description,
  path: irpinPage.path,
  imageUrl: '/images/ivan_roschin.webp',
});

export const dynamic = 'force-dynamic';

const abs = (path: string) => new URL(path, baseUrl).toString();

const TELEGRAM_URL = 'https://t.me/ivanroschin';
const WHATSAPP_URL = 'https://wa.me/380951983729';

export default async function IrpinPage() {
  let titles: Record<string, string> = {};
  try {
    const res = await servicePublicActions.list({ limit: 100 });
    titles = Object.fromEntries(res.items.map(s => [s.slug, s.title]));
  } catch {
    titles = {};
  }

  const services = pricesPage.groups
    .flatMap(g => g.items)
    .map(item => {
      const price = getServicePrice(item.slug);
      return {
        slug: item.slug,
        title: titles[item.slug] ?? item.fallbackTitle,
        price: price ? formatServicePrice(price) : null,
        href: `${routes.public.services}/${item.slug}`,
      };
    });

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'LegalService',
      name: `${person.role} ${person.name} — Ірпінь, Буча`,
      url: abs(irpinPage.path),
      image: abs('/images/ivan_roschin.webp'),
      telephone: contact.phone,
      email: person.email,
      priceRange: 'від 2 000 грн',
      areaServed: [
        ...irpinPage.towns.map(name => ({ '@type': 'City', name })),
        { '@type': 'AdministrativeArea', name: 'Київська область' },
      ],
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: irpinPage.servicesTitle,
        itemListElement: services.map(s => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: s.title, url: abs(s.href) },
        })),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: irpinPage.faq.map(f => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    },
    buildBreadcrumbJsonLd([
      { name: irpinPage.breadcrumb, path: irpinPage.path },
    ]),
  ];

  const phoneHref = `tel:${contact.phonePretty.replaceAll(' ', '')}`;
  const ghostButton =
    'border-border text-accent hover:bg-muted inline-flex min-h-12 items-center justify-center rounded-xl border px-6 py-3 text-sm font-semibold transition-colors';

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
        <p className={`${eyebrowClassName} mt-6`}>{irpinPage.hero.eyebrow}</p>
        <h1 className="title-app text-accent mt-3 max-w-4xl text-4xl font-semibold tracking-tight lg:text-6xl">
          {irpinPage.hero.title}
        </h1>
        <p className="text-app mt-6 max-w-3xl text-base leading-7 lg:text-lg">
          {irpinPage.hero.lead}
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a href={phoneHref} className={ghostButton}>
            {contact.phonePretty}
          </a>
          <a
            href={TELEGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={ghostButton}
          >
            Telegram
          </a>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={ghostButton}
          >
            WhatsApp
          </a>
        </div>
      </section>

      <section className="container pb-12 lg:pb-16">
        <h2 className={sectionTitleClassName}>{irpinPage.benefits.title}</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {irpinPage.benefits.items.map(item => (
            <div key={item.title} className={`${panelClassName} p-6`}>
              <h3 className="text-app font-semibold">{item.title}</h3>
              <p className="text-muted-foreground mt-2 text-sm leading-6">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="container pb-12 lg:pb-16">
        <div className={`${panelClassName} p-6 lg:p-10`}>
          <h2 className={`${sectionTitleClassName} mt-0`}>
            {irpinPage.local.title}
          </h2>
          <ul className="text-app mt-6 grid gap-3 md:grid-cols-2">
            {irpinPage.local.items.map(item => (
              <li key={item} className="flex gap-3 leading-7">
                <span aria-hidden className="text-accent">
                  —
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container pb-12 lg:pb-16">
        <h2 className={sectionTitleClassName}>{irpinPage.servicesTitle}</h2>
        <ul
          className={`${panelClassName} divide-border mt-6 divide-y px-6 lg:px-8`}
        >
          {services.map(s => (
            <li
              key={s.slug}
              className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
            >
              <Link
                href={s.href}
                className="text-app hover:text-accent font-semibold underline-offset-4 hover:underline"
              >
                {s.title}
              </Link>
              {s.price && (
                <span className="text-accent shrink-0 font-semibold whitespace-nowrap">
                  {s.price}
                </span>
              )}
            </li>
          ))}
        </ul>
        <p className="text-muted-foreground mt-4 text-sm">
          Детальніше про вартість — на сторінці{' '}
          <Link href={routes.public.prices} className="text-accent underline">
            «Ціни»
          </Link>
          .
        </p>
      </section>

      <section className="container pb-12 lg:pb-16">
        <h2 className={sectionTitleClassName}>Часті питання</h2>
        <div className="mt-6 max-w-4xl space-y-4">
          {irpinPage.faq.map(item => (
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
            {irpinPage.cta.title}
          </h2>
          <p className="text-app mt-3 max-w-2xl">{irpinPage.cta.text}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              href={getRouteUrl('order')}
              className="bg-accent inline-flex min-h-12 items-center justify-center rounded-xl px-6 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
            >
              {irpinPage.cta.primary}
            </Link>
            <a href={phoneHref} className={ghostButton}>
              {irpinPage.cta.secondary}
            </a>
          </div>
        </div>
      </section>
      <Footer />
      <ScrollToTopButton />
    </main>
  );
}
