import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArticleCard } from '@/components/ArticleCard';
import { useArticles } from '@/hooks/useArticles';
import { useCategories } from '@/hooks/useCategories';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function LatestNewsPage() {
  const [page, setPage] = useState(1);
  const { categories } = useCategories();
  const [catFilter, setCatFilter] = useState<string>('');
  const [params] = useSearchParams();

  const { articles, loading, total, totalPages } = useArticles({
    status: 'published',
    categorySlug: catFilter || undefined,
    page,
    limit: 12,
  });

  return (
    <div className="container-portal py-10">
      <h1 className="font-display text-3xl font-extrabold text-ink">Últimas notícias</h1>
      <p className="mt-2 text-ink-500">
        A cobertura mais recente do Conecta News. {total > 0 && `(${total} matéria${total > 1 ? 's' : ''})`}
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          onClick={() => { setCatFilter(''); setPage(1); }}
          className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
            !catFilter ? 'bg-brand text-white' : 'bg-ink-50 text-ink-700 hover:bg-ink-100'
          }`}
        >
          Todas
        </button>
        {categories.filter((c) => c.slug !== 'ultimas').map((c) => (
          <button
            key={c.id}
            onClick={() => { setCatFilter(c.slug); setPage(1); }}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
              catFilter === c.slug ? 'bg-brand text-white' : 'bg-ink-50 text-ink-700 hover:bg-ink-100'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {loading ? (
          <p className="py-20 text-center text-sm text-ink-400">Carregando…</p>
        ) : articles.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-ink-500">Nenhuma matéria publicada ainda nesta seleção.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
          </div>
        )}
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
    </div>
  );
}
