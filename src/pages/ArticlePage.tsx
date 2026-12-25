import { useEffect, useState } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import { Clock, Calendar, Link2, Share2, AlertCircle, ArrowLeft } from 'lucide-react';
import { supabase } from '@/services/supabase';
import type { Article, Profile, Category } from '@/types';
import { formatPtBrDate, formatPtBrDateTime, readingTime, relativeTime, truncate } from '@/utils/format';
import { sanitizeArticleHtml } from '@/utils/sanitize';
import { ArticleCard } from '@/components/ArticleCard';
import { AdBanner } from '@/components/AdBanner';
import type { ArticleWithRelations } from '@/types';

interface FullArticle extends Article {
  profiles: Pick<Profile, 'id' | 'public_name' | 'slug' | 'photo_url' | 'bio'> | null;
  categories: Pick<Category, 'id' | 'name' | 'slug'> | null;
}

export function ArticlePage() {
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<FullArticle | null>(null);
  const [author, setAuthor] = useState<Profile | null>(null);
  const [related, setRelated] = useState<ArticleWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    (async () => {
      const { data } = await supabase
        .from('articles')
        .select(
          '*, profiles:profiles!articles_author_id_fkey(id, public_name, slug, photo_url, bio), categories:categories!articles_category_id_fkey(id, name, slug)',
        )
        .eq('slug', slug)
        .maybeSingle();

      if (!active) return;
      if (!data || (data as Article).status !== 'published') {
        setNotFound(true);
        setLoading(false);
        return;
      }
      setArticle(data as FullArticle);
      setLoading(false);

      if ((data as FullArticle).profiles?.slug) {
        const { data: prof } = await supabase
          .from('profiles')
          .select('*')
          .eq('slug', (data as FullArticle).profiles!.slug)
          .maybeSingle();
        if (active) setAuthor(prof as Profile | null);
      }

      const catId = (data as FullArticle).category_id;
      if (catId) {
        const { data: relData } = await supabase
          .from('articles')
          .select('id, title, slug, subtitle, excerpt, featured_image_url, featured_image_alt, published_at, created_at, categories:categories!articles_category_id_fkey(id, name, slug), profiles:profiles!articles_author_id_fkey(id, public_name, slug)')
          .eq('status', 'published')
          .eq('category_id', catId)
          .neq('id', (data as FullArticle).id)
          .order('published_at', { ascending: false, nullsFirst: false })
          .limit(3);
        if (active) setRelated((relData as unknown as ArticleWithRelations[]) ?? []);
      }
    })();
    return () => { active = false; };
  }, [slug]);

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: article?.title, url: window.location.href });
      } catch {
        // user cancelled
      }
    } else {
      copyUrl();
    }
  };

  if (loading) {
    return <div className="container-portal py-20 text-center text-sm text-ink-400">Carregando reportagem…</div>;
  }

  if (notFound || !article) {
    return <Navigate to="/404" replace />;
  }

  const renderBody = () => ({ __html: sanitizeArticleHtml(article.body) });

  return (
    <article>
      {/* Header */}
      <header className="border-b border-ink-100">
        <div className="container-portal py-8">
          <Link
            to={article.categories ? `/editoria/${article.categories.slug}` : '/ultimas'}
            className="text-xs font-bold uppercase tracking-wider text-brand-600 hover:underline"
          >
            {article.categories?.name ?? 'Notícias'}
          </Link>
          <h1 className="mt-3 max-w-4xl font-display text-3xl font-extrabold leading-tight text-ink sm:text-4xl lg:text-[2.75rem]">
            {article.title}
          </h1>
          {article.subtitle && (
            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-ink-500">{article.subtitle}</p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-ink-500">
            {article.profiles && (
              <Link to={`/autor/${article.profiles.slug ?? article.profiles.id}`} className="flex items-center gap-2 hover:text-brand">
                {article.profiles.photo_url ? (
                  <img src={article.profiles.photo_url} alt={article.profiles.public_name} className="h-8 w-8 rounded-full object-cover" />
                ) : (
                  <div className="h-8 w-8 rounded-full bg-brand-100 text-center text-xs font-bold leading-8 text-brand-700">
                    {article.profiles.public_name.charAt(0)}
                  </div>
                )}
                <span className="font-medium text-ink-700">{article.profiles.public_name}</span>
              </Link>
            )}
            <span className="flex items-center gap-1.5">
              <Calendar size={14} /> {formatPtBrDate(article.published_at)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock size={14} /> {readingTime(article.body)}
            </span>
          </div>
        </div>
      </header>

      {/* Featured image */}
      {article.featured_image_url && (
        <figure className="container-portal py-6">
          <img
            src={article.featured_image_url}
            alt={article.featured_image_alt ?? article.title}
            className="aspect-[16/9] w-full rounded-lg object-cover"
          />
          {(article.featured_image_caption || article.featured_image_credit) && (
            <figcaption className="mt-2 text-xs text-ink-400">
              {article.featured_image_caption}
              {article.featured_image_caption && article.featured_image_credit && ' · '}
              {article.featured_image_credit && `Foto: ${article.featured_image_credit}`}
            </figcaption>
          )}
        </figure>
      )}

      {/* Body + sidebar */}
      <div className="container-portal py-8">
        <div className="grid gap-10 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div
              className="prose-editorial max-w-editorial"
              dangerouslySetInnerHTML={renderBody()}
            />

            <AdBanner slot="article" variant="article" className="mt-8" />

            <div className="mt-8 border-t border-ink-100 pt-6">
              <p className="text-xs text-ink-400">
                {article.updated_at !== article.created_at && article.updated_at !== article.published_at && (
                  <>Atualizado em {formatPtBrDateTime(article.updated_at)}.</>
                )}
              </p>
            </div>

            {/* Share */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button onClick={share} className="btn-secondary">
                <Share2 size={16} /> Compartilhar
              </button>
              <button onClick={copyUrl} className="btn-secondary">
                <Link2 size={16} /> {copied ? 'Link copiado!' : 'Copiar link'}
              </button>
              <Link to="/correcao-de-noticias" className="btn-ghost text-ink-500">
                <AlertCircle size={16} /> Comunicar erro
              </Link>
            </div>

            {/* Author box */}
            {author && (
              <div className="mt-8 rounded-lg border border-ink-100 bg-ink-50 p-5">
                <Link to={`/autor/${author.slug ?? author.id}`} className="flex items-start gap-4">
                  {author.photo_url ? (
                    <img src={author.photo_url} alt={author.public_name} className="h-12 w-12 rounded-full object-cover" />
                  ) : (
                    <div className="h-12 w-12 rounded-full bg-brand text-center text-lg font-bold leading-12 text-white">
                      {author.public_name.charAt(0)}
                    </div>
                  )}
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">Autor</p>
                    <p className="font-display text-lg font-bold text-ink">{author.public_name}</p>
                    {author.bio && <p className="mt-1 line-clamp-3 text-sm text-ink-500">{truncate(author.bio, 200)}</p>}
                  </div>
                </Link>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            <Link to={article.categories ? `/editoria/${article.categories.slug}` : '/ultimas'} className="inline-flex items-center gap-1 text-sm text-brand-600 hover:underline">
              <ArrowLeft size={14} /> Voltar para {article.categories?.name ?? 'Últimas'}
            </Link>

            {related.length > 0 && (
              <div className="border-t border-ink-100 pt-4">
                <h3 className="mb-4 font-display text-sm font-bold uppercase tracking-wide text-ink-700">Relacionadas</h3>
                <div className="space-y-4">
                  {related.map((r) => (
                    <ArticleCard key={r.id} article={r} variant="compact" />
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </article>
  );
}
