import { useEffect, useState } from 'react';
import { supabase } from '@/services/supabase';
import type { ArticleWithRelations } from '@/types';

interface UseArticlesOptions {
  categorySlug?: string;
  search?: string;
  status?: string;
  authorId?: string;
  authorSlug?: string;
  limit?: number;
  page?: number;
  orderBy?: 'published_at' | 'created_at' | 'updated_at';
}

const PAGE_SIZE = 12;

export function useArticles(opts: UseArticlesOptions = {}) {
  const [articles, setArticles] = useState<ArticleWithRelations[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const limit = opts.limit ?? PAGE_SIZE;
  const page = opts.page ?? 1;
  const offset = (page - 1) * limit;

  useEffect(() => {
    let active = true;
    setLoading(true);
    (async () => {
      // Filtering on an embedded resource only restricts the parent rows when
      // the embed is !inner; otherwise every row comes back regardless of slug.
      const catEmbed = opts.categorySlug ? 'categories:categories!articles_category_id_fkey!inner' : 'categories:categories!articles_category_id_fkey';
      const authorEmbed = opts.authorSlug ? 'profiles:profiles!articles_author_id_fkey!inner' : 'profiles:profiles!articles_author_id_fkey';
      let q = supabase
        .from('articles')
        .select(
          `id, title, slug, subtitle, excerpt, body, author_id, category_id, status, featured_image_url, featured_image_alt, featured_image_caption, featured_image_credit, seo, published_at, scheduled_for, created_at, updated_at, ${authorEmbed}(id, public_name, slug, photo_url), ${catEmbed}(id, name, slug), article_tags(tag)`,
          { count: 'exact' },
        );

      if (opts.status === 'published') {
        q = q.eq('status', 'published').not('published_at', 'is', null);
      } else if (opts.status) {
        q = q.eq('status', opts.status);
      }

      if (opts.categorySlug) {
        q = q.filter('categories.slug', 'eq', opts.categorySlug);
      }
      if (opts.authorId) {
        q = q.eq('author_id', opts.authorId);
      }
      if (opts.authorSlug) {
        q = q.filter('profiles.slug', 'eq', opts.authorSlug);
      }
      if (opts.search) {
        q = q.or(`title.ilike.%${opts.search}%,subtitle.ilike.%${opts.search}%,excerpt.ilike.%${opts.search}%,body.ilike.%${opts.search}%`);
      }

      const orderCol = opts.orderBy ?? 'published_at';
      q = q.order(orderCol, { ascending: false, nullsFirst: false }).range(offset, offset + limit - 1);

      const { data, error: err, count } = await q;
      if (!active) return;
      if (err) {
        setError(err.message);
        setArticles([]);
      } else {
        setError(null);
        setArticles((data ?? []) as unknown as ArticleWithRelations[]);
        setTotal(count ?? 0);
      }
      setLoading(false);
    })();
    return () => { active = false; };
  }, [opts.categorySlug, opts.search, opts.status, opts.authorId, opts.authorSlug, opts.limit, page, opts.orderBy]);

  return { articles, total, loading, error, pageSize: limit, totalPages: Math.ceil(total / (limit || 1)) };
}
