import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/services/supabase';
import type { Profile, ArticleWithRelations } from '@/types';
import { ArticleCard } from '@/components/ArticleCard';

export function AuthorPage() {
  const { slug } = useParams<{ slug: string }>();
  const [author, setAuthor] = useState<Profile | null>(null);
  const [articles, setArticles] = useState<ArticleWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    (async () => {
      const { data: prof, error: profErr } = await supabase
        .rpc('get_public_author', { p_slug: slug })
        .maybeSingle();

      if (!active) return;
      if (profErr || !prof) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      setAuthor(prof as unknown as Profile);

      const { data: arts } = await supabase
        .from('articles')
        .select('id, title, slug, subtitle, excerpt, featured_image_url, featured_image_alt, published_at, created_at, categories:categories!articles_category_id_fkey(id, name, slug)')
        .eq('author_id', prof.id)
        .eq('status', 'published')
        .order('published_at', { ascending: false, nullsFirst: false })
        .limit(20);

      if (active) {
        setArticles((arts as unknown as ArticleWithRelations[]) ?? []);
        setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [slug]);

  if (loading) return <div className="container-portal py-20 text-center text-sm text-ink-400">Carregando…</div>;
  if (notFound || !author) {
    return (
      <div className="container-portal py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-ink">Perfil não encontrado</h1>
        <p className="mt-2 text-ink-500">Este perfil de jornalista não existe ou foi removido.</p>
      </div>
    );
  }

  return (
    <div className="container-portal py-10">
      <header className="border-b border-ink-100 pb-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          {author.photo_url ? (
            <img src={author.photo_url} alt={author.public_name} className="h-24 w-24 rounded-full object-cover" />
          ) : (
            <div className="h-24 w-24 rounded-full bg-brand text-center text-4xl font-bold leading-24 text-white">
              {author.public_name.charAt(0)}
            </div>
          )}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">Jornalista</p>
            <h1 className="mt-1 font-display text-3xl font-extrabold text-ink">{author.public_name}</h1>
            {author.approval_status !== 'approved' && (
              <p className="mt-1 inline-block rounded-full bg-ink-50 px-3 py-1 text-xs font-medium text-ink-500">
                Cadastro em análise pela redação
              </p>
            )}
            {author.bio && <p className="mt-3 max-w-2xl leading-relaxed text-ink-600">{author.bio}</p>}
            {author.specialties && author.specialties.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {author.specialties.map((s, i) => (
                  <span key={i} className="badge-brand">{s}</span>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      <section className="mt-8">
        <h2 className="section-title mb-5">Reportagens publicadas</h2>
        {articles.length === 0 ? (
          <p className="text-ink-400">Ainda não há reportagens publicadas.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
