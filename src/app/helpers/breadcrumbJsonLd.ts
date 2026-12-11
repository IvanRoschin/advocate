import { baseUrl } from '@/app/config/routes';

export type Crumb = { name: string; path: string };

/** schema.org BreadcrumbList — Google показує ланцюжок замість URL у видачі. */
export const buildBreadcrumbJsonLd = (crumbs: Crumb[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: 'Головна', path: '/' }, ...crumbs].map((c, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: c.name,
    item: new URL(c.path, baseUrl).toString(),
  })),
});
