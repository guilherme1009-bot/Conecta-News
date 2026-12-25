import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Play } from 'lucide-react';
import { supabase } from '@/services/supabase';
import type { ArticleWithRelations } from '@/types';
import { useCategories } from '@/hooks/useCategories';
import { ArticleCard } from '@/components/ArticleCard';
import { AdBanner } from '@/components/AdBanner';
import { relativeTime, truncate } from '@/utils/format';

export function HomePage() {
  const { categories } = useCategories();
  const [lead, setLead] = useState<ArticleWithRelations | null>(null);
  const [latest, setLatest] = useState<ArticleWithRelations[]>([]);
  const [featured, setFeatured] = useState<ArticleWithRelations[]>([]);
  const [byCategory, setByCategory] = useState<Record<string, ArticleWithRelations[]>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      const select =
        'id, title, slug, subtitle, excerpt, body, author_id, category_id, status, featured_image_url, featured_image_alt, featured_image_caption, featured_image_credit, published_at, created_at, updated_at, profiles:profiles!articles_author_id_fkey(id, public_name, slug, photo_url), categories:categories!articles_category_id_fkey(id, name, slug)';

      const [{ data: leadData }, { data: latestData }, { data: featuredData }] = await Promise.all([
        supabase
          .from('articles')
          .select(select)
          .eq('status', 'published')
          .order('published_at', { ascending: false, nullsFirst: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from('articles')
          .select(select)
          .eq('status', 'published')
          .order('published_at', { ascending: false, nullsFirst: false })
          .range(0, 11),
        supabase
          .from('articles')
          .select(select)
          .eq('status', 'published')
          .order('published_at', { ascending: false, nullsFirst: false })
          .range(12, 16),
      ]);

      if (!active) return;
      const leadArticle = (leadData as unknown as ArticleWithRelations) ?? null;
      setLead(leadArticle);

      // Remove the lead from the latest list to avoid duplication
      const leadId = leadArticle?.id;
      const allLatest = (latestData as unknown as ArticleWithRelations[]) ?? [];
      const latestFiltered = leadId ? allLatest.filter((a) => a.id !== leadId) : allLatest;
      setLatest(latestFiltered.slice(0, 6));

      // Remove lead and latest IDs from featured to avoid duplication
      const usedIds = new Set<string>();
      if (leadId) usedIds.add(leadId);
      latestFiltered.slice(0, 6).forEach((a) => usedIds.add(a.id));
      const allFeatured = (featuredData as unknown as ArticleWithRelations[]) ?? [];
      setFeatured(allFeatured.filter((a) => !usedIds.has(a.id)).slice(0, 5));

      // Per-category top 4, excluding already-shown articles
      const catMap: Record<string, ArticleWithRelations[]> = {};
      const editableCats = categories.filter((c) => c.slug !== 'ultimas');
      await Promise.all(
        editableCats.map(async (cat) => {
          const { data } = await supabase
            .from('articles')
            .select(
              `id, title, slug, subtitle, excerpt, body, author_id, category_id, status, featured_image_url, featured_image_alt, featured_image_caption, featured_image_credit, published_at, created_at, updated_at,
               profiles:profiles!articles_author_id_fkey(id, public_name, slug, photo_url),
               categories:categories!articles_category_id_fkey!inner(id, name, slug)`,
            )
            .eq('status', 'published')
            .eq('categories.slug', cat.slug)
            .order('published_at', { ascending: false, nullsFirst: false })
            .limit(8);
          const items = ((data as unknown as ArticleWithRelations[]) ?? []).filter(
            (a) => !usedIds.has(a.id),
          );
          catMap[cat.slug] = items.slice(0, 4);
        }),
      );
      if (active) {
        setByCategory(catMap);
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [categories.length]);

  if (loading) {
    return (
      <div className="container-portal py-20">
        <div className="mx-auto h-1 w-32 animate-pulse rounded-full bg-brand-100" />
        <p className="mt-4 text-center text-sm text-ink-400">Carregando notícias…</p>
      </div>
    );
  }

  const editableCats = categories.filter((c) => c.slug !== 'ultimas');
  const hasContent = lead || latest.length > 0;

  return (
    <div>
      {/* Home top ad — acima de tudo, incluindo as notícias */}
      <AdBanner slot="home_top" variant="leaderboard" className="container-portal pt-6" />

      {/* Lead */}
      {lead && (
        <section className="border-b border-ink-100">
          <div className="container-portal py-8">
            <Link to={`/noticia/${lead.slug}`} className="group grid gap-6 lg:grid-cols-2 lg:gap-10">
              {lead.featured_image_url ? (
                <div className="overflow-hidden rounded-lg">
                  <img
                    src={lead.featured_image_url}
                    alt={lead.featured_image_alt ?? lead.title}
                    className="aspect-[16/10] w-full rounded-lg object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>
              ) : (
                <div className="aspect-[16/10] w-full rounded-lg bg-ink-100" />
              )}
              <div className="flex flex-col justify-center">
                {lead.categories && (
                  <Link
                    to={`/editoria/${lead.categories.slug}`}
                    onClick={(e) => { e.stopPropagation(); e.preventDefault(); }}
                    className="mb-3 inline-block w-fit text-xs font-bold uppercase tracking-wider text-brand-600 hover:underline"
                  >
                    {lead.categories.name}
                  </Link>
                )}
                <h1 className="font-display text-3xl font-extrabold leading-tight text-ink transition-colors group-hover:text-brand sm:text-4xl lg:text-[2.75rem]">
                  {lead.title}
                </h1>
                {lead.subtitle && (
                  <p className="mt-4 text-lg leading-relaxed text-ink-500">{lead.subtitle}</p>
                )}
                <div className="mt-6 flex items-center gap-3 text-sm text-ink-400">
                  {lead.profiles && (
                    <span>
                      por{' '}
                      <Link
                        to={`/autor/${lead.profiles.slug ?? lead.profiles.id}`}
                        onClick={(e) => { e.stopPropagation(); e.preventDefault(); }}
                        className="font-medium text-ink-600 hover:text-brand"
                      >
                        {lead.profiles.public_name}
                      </Link>
                    </span>
                  )}
                  <span>·</span>
                  <span className="flex items-center gap-1">
                    <Clock size={14} /> {relativeTime(lead.published_at)}
                  </span>
                </div>
              </div>
            </Link>
          </div>
        </section>
      )}

      {!hasContent && (
        <div className="container-portal py-24 text-center">
          <h1 className="font-display text-2xl font-bold text-ink">Conecta News</h1>
          <p className="mt-3 max-w-md mx-auto text-ink-500">
            Ainda não há reportagens publicadas. O portal está em preparação editorial.
            Volte em breve.
          </p>
        </div>
      )}

      {/* Latest + Featured sidebar */}
      {hasContent && (
        <section className="border-b border-ink-100">
          <div className="container-portal py-10">
            <div className="grid gap-10 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <div className="mb-5 flex items-center justify-between">
                  <h2 className="section-title">Últimas notícias</h2>
                  <Link to="/ultimas" className="text-sm font-semibold text-brand-600 hover:underline">
                    Ver todas
                  </Link>
                </div>
                <div className="grid gap-6 sm:grid-cols-2">
                  {latest.slice(0, 2).map((a) => (
                    <ArticleCard key={a.id} article={a} variant="default" />
                  ))}
                </div>
                {latest.length > 2 && (
                  <AdBanner slot="in_feed" variant="feed" className="my-6" />
                )}
                <div className="grid gap-6 sm:grid-cols-2">
                  {latest.slice(2).map((a) => (
                    <ArticleCard key={a.id} article={a} variant="default" />
                  ))}
                </div>
              </div>

              <aside>
                <AdBanner slot="sidebar" variant="sidebar" className="mb-6" />
                <div className="mb-5 flex items-center justify-between">
                  <h2 className="section-title">Em destaque</h2>
                </div>
                <ol className="space-y-4">
                  {featured.slice(0, 5).map((a, i) => (
                    <li key={a.id} className="flex gap-3 border-b border-ink-100 pb-4 last:border-0 last:pb-0">
                      <span className="font-display text-2xl font-extrabold leading-none text-brand-200">
                        {i + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        {a.categories && (
                          <Link to={`/editoria/${a.categories.slug}`} className="text-[11px] font-semibold uppercase tracking-wide text-brand-600 hover:underline">
                            {a.categories.name}
                          </Link>
                        )}
                        <Link to={`/noticia/${a.slug}`} className="mt-0.5 block">
                          <h3 className="font-display text-sm font-bold leading-snug text-ink hover:text-brand">
                            {truncate(a.title, 90)}
                          </h3>
                        </Link>
                      </div>
                    </li>
                  ))}
                </ol>
              </aside>
            </div>
          </div>
        </section>
      )}

      {/* Videos placeholder */}
      <section className="border-b border-ink-100 bg-ink-50">
        <div className="container-portal py-10">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="section-title">Vídeos</h2>
            <Link to="/videos" className="text-sm font-semibold text-brand-600 hover:underline">
              Ver todos
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="group rounded-lg border border-ink-100 bg-white p-4">
                <div className="mb-3 flex aspect-video items-center justify-center rounded-md bg-ink-100">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand/90 text-white">
                    <Play size={18} fill="white" />
                  </div>
                </div>
                <p className="text-sm font-semibold text-ink-400">Conteúdo audiovisual</p>
                <p className="mt-1 text-xs text-ink-300">Funcionalidade em preparação</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-ink-400">
            A integração de vídeos será ativada quando o provedor de hospedagem estiver configurado.
          </p>
        </div>
      </section>

      {/* Per-category sections */}
      {editableCats.map((cat) => {
        const items = byCategory[cat.slug] ?? [];
        if (items.length === 0) return null;
        const [main, ...rest] = items;
        return (
          <section key={cat.slug} className="border-b border-ink-100">
            <div className="container-portal py-10">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="section-title">{cat.name}</h2>
                <Link to={`/editoria/${cat.slug}`} className="flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline">
                  Ver todas <ArrowRight size={14} />
                </Link>
              </div>
              <div className="grid gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2">
                  {main && <ArticleCard article={main} />}
                </div>
                <div className="space-y-4">
                  {rest.slice(0, 3).map((a) => (
                    <ArticleCard key={a.id} article={a} variant="compact" />
                  ))}
                </div>
              </div>
            </div>
          </section>
        );
      })}

      {/* Empty category note */}
      {hasContent && editableCats.length > 0 && Object.values(byCategory).every((v) => v.length === 0) && (
        <section className="container-portal py-10 text-center text-sm text-ink-400">
          As editorias serão preenchidas conforme as reportagens forem publicadas.
        </section>
      )}
    </div>
  );
}
