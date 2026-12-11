import { Types } from 'mongoose';

import { Article, Category } from '@/app/models';
import type {
  ArticleAdminRow,
  ArticlePublicFullRow,
  ArticlePublicRow,
  CreateArticleRequestDTO,
} from '@/app/types';
import { createQuery } from './queryFactory';
const PUBLIC_SORT = { publishedAt: -1, _id: -1 } as const;

const articleQuery = createQuery(Article);

export const articleRepo = {
  /* ================= CRUD ================= */

  async findAllPaginated(page: number, limit: number) {
    return articleQuery()
      .sortBy({ createdAt: -1 })
      .paginate(page, limit)
      .execWithCount<ArticleAdminRow>();
  },

  async findById(id: string) {
    return Article.findById(id);
  },

  async findBySlug(slug: string) {
    return Article.findOne({ slug })
      .populate('categoryId', 'title slug')
      .populate('authorId', 'name avatar')
      .populate('serviceId', 'title slug')
      .lean<ArticlePublicFullRow>();
  },

  async create(data: CreateArticleRequestDTO) {
    return Article.create(data);
  },

  async update(
    id: string,
    data: Partial<CreateArticleRequestDTO & { slug: string; src: string[] }>
  ): Promise<ArticleAdminRow | null> {
    return Article.findByIdAndUpdate(id, data, {
      returnDocument: 'after',
      runValidators: true,
    }).lean<ArticleAdminRow>();
  },

  async deleteById(id: string) {
    return Article.findByIdAndDelete(id);
  },
};

export const articleQueries = {
  async list(args: { page?: number; limit?: number; categorySlug?: string }) {
    const page = Math.max(1, args?.page ?? 1);
    const limit = Math.max(1, args?.limit ?? 10);

    const categoryId = args?.categorySlug
      ? await resolveCategoryIdBySlug(args.categorySlug)
      : null;

    // Невідома категорія — порожній список, а не всі статті.
    if (args?.categorySlug && !categoryId) {
      return { items: [] as ArticlePublicRow[], total: 0, hasMore: false };
    }

    return articleQuery()
      .where({
        status: 'published',
        ...(categoryId ? { categoryId } : {}),
      })
      .sortBy(PUBLIC_SORT)
      .paginate(page, limit)
      .execWithCount<ArticlePublicRow>();
  },

  async recent(limit = 5) {
    return Article.find({ status: 'published' })
      .sort({ publishedAt: -1, _id: -1 })
      .limit(limit)
      .select('slug title publishedAt')
      .lean();
  },

  /**
   * «Схожі статті». Раніше — завжди N найновіших у категорії, тож старі
   * статті не отримували жодного внутрішнього посилання («сироти» для
   * Google), а статті без категорії не мали блоку взагалі.
   * Тепер: наступні за датою статті тієї ж категорії по колу (кожна стаття
   * отримує посилання від сусідніх), а нестача добирається свіжими
   * статтями з інших категорій.
   */
  async related(args: {
    categoryId?: string | null;
    excludeSlug: string;
    limit?: number;
  }): Promise<ArticlePublicRow[]> {
    const limit = args.limit ?? 6;
    const picked: ArticlePublicRow[] = [];

    if (args.categoryId && Types.ObjectId.isValid(args.categoryId)) {
      const sameCategory = await Article.find({
        status: 'published',
        categoryId: new Types.ObjectId(args.categoryId),
      })
        .sort(PUBLIC_SORT)
        .limit(200)
        .lean<ArticlePublicRow[]>();

      const idx = sameCategory.findIndex(a => a.slug === args.excludeSlug);
      const others = sameCategory.filter(a => a.slug !== args.excludeSlug);
      // починаємо з наступної за поточною (по колу)
      const start = idx >= 0 ? idx % Math.max(others.length, 1) : 0;
      for (let i = 0; i < others.length && picked.length < limit; i++) {
        picked.push(others[(start + i) % others.length]);
      }
    }

    if (picked.length < limit) {
      const exclude = [args.excludeSlug, ...picked.map(a => a.slug)];
      const fill = await Article.find({
        status: 'published',
        slug: { $nin: exclude },
      })
        .sort(PUBLIC_SORT)
        .limit(limit - picked.length)
        .lean<ArticlePublicRow[]>();
      picked.push(...fill);
    }

    return picked;
  },

  /**
   * Статті для сторінки послуги: спершу ті, що привʼязані до послуги
   * (serviceId), далі — найсвіжіші, щоб блок не був порожнім.
   */
  async forService(args: {
    serviceId: string;
    limit?: number;
  }): Promise<ArticlePublicRow[]> {
    const limit = args.limit ?? 6;
    const linked = Types.ObjectId.isValid(args.serviceId)
      ? await Article.find({
          status: 'published',
          serviceId: new Types.ObjectId(args.serviceId),
        })
          .sort(PUBLIC_SORT)
          .limit(limit)
          .lean<ArticlePublicRow[]>()
      : [];

    if (linked.length >= limit) return linked;

    const fill = await Article.find({
      status: 'published',
      slug: { $nin: linked.map(a => a.slug) },
    })
      .sort(PUBLIC_SORT)
      .limit(limit - linked.length)
      .lean<ArticlePublicRow[]>();

    return [...linked, ...fill];
  },

  async categories() {
    return Article.aggregate([
      { $match: { status: 'published', categoryId: { $ne: null } } },
      { $group: { _id: '$categoryId', count: { $sum: 1 } } },
      {
        $lookup: {
          from: 'categories', // перевір реальну назву колекції в MongoDB
          localField: '_id',
          foreignField: '_id',
          as: 'category',
        },
      },
      { $unwind: '$category' }, // одночасно відкидає "осиротілі" categoryId, що вказують на видалену категорію
      {
        $project: {
          _id: 0,
          categoryId: '$_id',
          title: '$category.title',
          slug: '$category.slug',
          count: 1,
        },
      },
    ]);
  },
};

async function resolveCategoryIdBySlug(slug: string) {
  const category = await Category.findOne({ slug })
    .select('_id')
    .lean<{ _id: Types.ObjectId }>();

  return category?._id ?? null;
}
