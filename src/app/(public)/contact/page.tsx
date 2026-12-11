import type { Metadata } from 'next';

import { baseUrl } from '@/app/config/routes';
import { contact } from '@/app/resources';
import { CONTACT_PAGE_LAYOUT } from '@/app/resources/content/pages/contact.layout';

import {
  CONTACT_PAGE_SECTIONS,
  ContactPageProps,
} from './_components/contact.sections';

const contactPageData: ContactPageProps = {
  phone: contact.phonePretty,
  email: contact.email,
  address: contact.address,
  city: contact.city,
  region: contact.region,
  postalCode: contact.postalCode,
  country: contact.country,
  latitude: contact.latitude,
  longitude: contact.longitude,
  workHours: contact.workHours,
  mapEmbedUrl: contact.mapEmbedUrl,
};

export const metadata: Metadata = {
  title: contact.seo.title,
  description: contact.seo.description,
  alternates: {
    canonical: new URL(contact.seo.canonical, baseUrl).toString(),
  },
  openGraph: {
    title: contact.seo.openGraph.title,
    description: contact.seo.openGraph.description,
    type: contact.seo.openGraph.type,
    url: new URL(contact.seo.openGraph.url, baseUrl).toString(),
    images: [
      {
        url: new URL('/images/ivan_roschin.webp', baseUrl).toString(),
        width: 680,
        height: 1024,
        alt: 'Адвокат Іван Рощин',
      },
    ],
  },
};

// Organization/LegalService JSON-LD now lives sitewide in the root layout
// (see buildSiteJsonLd) — this page only adds its own WebPage entry.
function buildJsonLd(data: typeof contact) {
  const webPage = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: data.seo.title,
    url: `${data.structuredData.siteUrl}${data.path}`,
    description: data.seo.description,
  };

  return [webPage];
}

export default function ContactPage() {
  const jsonLd = buildJsonLd(contact);

  return (
    <>
      {jsonLd.map((item, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(item),
          }}
        />
      ))}

      {CONTACT_PAGE_LAYOUT.map(sectionKey => {
        const Section = CONTACT_PAGE_SECTIONS[sectionKey];
        return <Section key={sectionKey} {...contactPageData} />;
      })}
    </>
  );
}
