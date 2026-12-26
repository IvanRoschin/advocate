import { articlePublicActions } from '@/app/actions/article.actions';
import { generateMetadata as buildMetadata } from '@/app/helpers/generateMetadata';
import { renderLayout } from '@/app/lib/layouts/renderLayout';
import { BLOG_PAGE_SIZE } from '@/app/resources/content';
import {
  blogLayout,
  BlogLayoutNode,
} from '@/app/resources/content/pages/blog.layout';

import { BLOG_SECTIONS } from '../_components/blog.sections';

import type { Metadata } from 'next';

const BLOG_TITLE = 'Блог адвоката | Іван Рощин';
const BLOG_DESCRIPTION =
  'Статті адвоката Івана Рощина про цивільне, господарське та адміністративне право: практичні поради, роз’яснення законодавства, судова практика.';

type BlogPageProps = {
  searchParams: Promise<{ category?: string; page?: string }>;
};

const parsePage = (raw?: string) => {
  const n = Number.parseInt(raw ?? '', 10);
  return Number.isFinite(n) && n > 1 ? n : 1;
};

/**
 * /blog?category=… — відфільтрований список, а не окрема сторінка.
 * Раніше canonical вказував на /blog при іншому вмісті, і Google обирав
 * власну канонічну («канонічні версії, вибрані Google і користувачем,
 * не збігаються»). Тепер: self-canonical + noindex,follow — фільтри не
 * індексуються, а посилання на статті з них Google проходить.
 */
export async function generateMetadata({
  searchParams,
}: BlogPageProps): Promise<Metadata> {
  const { category, page: rawPage } = await searchParams;
  const page = parsePage(rawPage);

  if (!category) {
    // /blog?page=N — окремі індексовані сторінки зі своїм canonical,
    // щоб Google знаходив статті поза першою сторінкою.
    const path = page > 1 ? `/blog?page=${page}` : '/blog';
    return buildMetadata({
      title:
        page > 1 ? `Блог адвоката — сторінка ${page} | Іван Рощин` : BLOG_TITLE,
      description: BLOG_DESCRIPTION,
      path,
      canonical: path,
      imageUrl: '/images/ivan_roschin.webp',
    });
  }

  const path = `/blog?category=${encodeURIComponent(category)}`;
  return buildMetadata({
    title: BLOG_TITLE,
    description: BLOG_DESCRIPTION,
    path,
    canonical: path,
    imageUrl: '/images/ivan_roschin.webp',
    extra: { robots: { index: false, follow: true } },
  });
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const { category, page: rawPage } = await searchParams;
  const page = parsePage(rawPage);

  const [list, recent, categories] = await Promise.all([
    articlePublicActions.list({
      categorySlug: category,
      page,
      limit: BLOG_PAGE_SIZE,
    }),
    articlePublicActions.recent(5),
    articlePublicActions.categories(),
  ]);

  return (
    <main className="bg-background text-foreground min-h-screen">
      {renderLayout({
        layout: blogLayout as BlogLayoutNode[],
        sections: BLOG_SECTIONS,
        sectionProps: {
          category,
          initialItems: list.items,
          hasMore: list.hasMore,
          page,
          totalPages: Math.max(
            1,
            Math.ceil((list.total ?? 0) / BLOG_PAGE_SIZE)
          ),
          recent,
          categories,
        },
      })}
    </main>
  );
}
