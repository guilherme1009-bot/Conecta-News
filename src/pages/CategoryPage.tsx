import { useState } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { ArticleCard } from '@/components/ArticleCard';
import { useArticles } from '@/hooks/useArticles';
import { useCategories } from '@/hooks/useCategories';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const { categories, loading: catsLoading } = useCategories();
  const [page, setPage] = useState(1);

  const category = categories.find((c) => c.slug === slug);

  if (!catsLoading && !category) {
    return <Navigate to="/404" replace />;
  }

  const { articles, loading, total, totalPages } = useArticles({
    status: 'published',
    categorySlug: slug,
    page,
    limit: 12,
  });

  if (catsLoading) {
    return <div className="container-portal py-20 text-center text-sm text-ink-400">Carregando…</div>;
  }

  return (
    <div className="container-portal py-10">
      <header className="mb-8 border-b border-ink-100 pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">Editoria</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-ink sm:text-4xl">{category!.name}</h1>
        {category!.description && <p className="mt-2 max-w-2xl text-ink-500">{category!.description}</p>}
        {total > 0 && <p className="mt-1 text-sm text-ink-400">{total} matéria{total > 1 ? 's' : ''}</p>}
      </header>

      {loading ? (
        <p className="py-20 text-center text-sm text-ink-400">Carregando…</p>
      ) : articles.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-ink-500">Ainda não há reportagens publicadas nesta editoria.</p>
        </div>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="btn-secondary"
              >
                <ChevronLeft size={16} /> Anterior
              </button>
              <span className="px-3 text-sm text-ink-500">
                Página {page} de {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="btn-secondary"
              >
                Próxima <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
