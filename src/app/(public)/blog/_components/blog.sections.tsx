import type { ReactNode } from 'react';

import Footer from '@/app/components/footer/Footer';
import type { BlogSectionKey } from '@/app/resources/content/pages/blog.layout';
import {
  ArticleListItemDto,
  BlogCategoryItemDto,
  BlogRecentPostItemDto,
} from '@/app/types';
import { Header, ScrollToTopButton, Socials } from '@/components';
import { BlogArticlesFeed } from './BlogArticlesFeed';
import { BlogPagination } from './BlogPagination';
import BlogAside from './BlogAside';
import BlogHero from './BlogHero';
/* --------------------------------- Types ---------------------------------- */

type BlogSectionProps = {
  category?: string;
  initialItems: ArticleListItemDto[];
  hasMore: boolean;
  page: number;
  totalPages: number;
  recent: BlogRecentPostItemDto[];
  categories: BlogCategoryItemDto[];
};

export type BlogSectionComponent = (props: BlogSectionProps) => ReactNode;

/* -------------------------------- Sections -------------------------------- */

const HeroSection: BlogSectionComponent = () => <BlogHero />;

const FiltersSection: BlogSectionComponent = ({
  recent,
  categories,
  category,
}) => (
  <aside className="border-accent w-full min-w-0 shrink-0 space-y-4 pl-4 lg:sticky lg:top-24 lg:w-80 lg:self-start lg:border-l">
    <BlogAside
      recent={recent}
      categories={categories}
      activeCategory={category ?? ''}
    />
  </aside>
);

const ArticlesSection: BlogSectionComponent = ({
  initialItems,
  hasMore,
  category,
  page,
  totalPages,
}) => (
  <section className="min-w-0 flex-1">
    {/*
      key: при переході між категоріями (клієнтська навігація в межах /blog)
      компонент перемонтовується, інакше InfiniteScroll лишав старий список.
    */}
    <BlogArticlesFeed
      key={`${category ?? 'all'}-${page}`}
      initialItems={initialItems}
      hasMore={hasMore}
      category={category}
      page={page}
    />
    <BlogPagination page={page} totalPages={totalPages} category={category} />
  </section>
);

const PaginationSection: BlogSectionComponent = () => null;
const SubscribeSection: BlogSectionComponent = () => null;
const SocialsSection: BlogSectionComponent = () => <Socials />;
const HeaderSection: BlogSectionComponent = () => <Header />;
const FooterSection: BlogSectionComponent = () => <Footer />;
const ScrollToTopSection: BlogSectionComponent = () => <ScrollToTopButton />;

/* ------------------------------ Registry ---------------------------------- */

export const BLOG_SECTIONS: Record<BlogSectionKey, BlogSectionComponent> = {
  socials: SocialsSection,
  header: HeaderSection,
  hero: HeroSection,
  filters: FiltersSection,
  articles: ArticlesSection,
  pagination: PaginationSection,
  subscribe: SubscribeSection,
  footer: FooterSection,
  scrollToTop: ScrollToTopSection,
};
