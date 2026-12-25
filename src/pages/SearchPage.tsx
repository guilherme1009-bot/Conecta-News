import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search as SearchIcon, X } from 'lucide-react';
import { ArticleCard } from '@/components/ArticleCard';
import { useArticles } from '@/hooks/useArticles';
import { useCategories } from '@/hooks/useCategories';

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const [input, setInput] = useState(q);
  const [page, setPage] = useState(1);
  const { categories } = useCategories();
  const [catFilter, setCatFilter] = useState('');

  useEffect(() => {
    setInput(q);
    setPage(1);
  }, [q]);

  const { articles, loading, total, totalPages, error } = useArticles({
    search: q || undefined,
    status: 'published',
    categorySlug: catFilter || undefined,
    page,
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setParams(input.trim() ? { q: input.trim() } : {});
  };

  return (
    <div className="container-portal py-10">
      <h1 className="font-display text-3xl font-extrabold text-ink">Busca</h1>
      <p className="mt-2 text-ink-500">Pesquise por título, conteúdo, autor ou editoria.</p>

      <form onSubmit={submit} className="mt-6 max-w-xl">
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" size={18} />
          <input
            type="search"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Digite sua busca..."
            autoFocus
            className="input pl-10 pr-10"
          />
          {input && (
            <button type="button" onClick={() => setInput('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600">
              <X size={16} />
            </button>
          )}
        </div>
        <button type="submit" className="btn-primary mt-3">Buscar</button>
      </form>

      {q && (
        <div className="mt-6 flex flex-wrap gap-2">
          <button onClick={() => setCatFilter('')} className={`rounded-full px-3 py-1 text-sm ${!catFilter ? 'bg-brand text-white' : 'bg-ink-50 text-ink-700'}`}>
            Todas
          </button>
          {categories.filter((c) => c.slug !== 'ultimas').map((c) => (
            <button key={c.id} onClick={() => setCatFilter(c.slug)} className={`rounded-full px-3 py-1 text-sm ${catFilter === c.slug ? 'bg-brand text-white' : 'bg-ink-50 text-ink-700'}`}>
              {c.name}
            </button>
          ))}
        </div>
      )}

      <div className="mt-8">
        {!q && (
          <p className="py-10 text-center text-ink-400">Digite um termo para começar a busca.</p>
        )}
        {q && loading && <p className="py-10 text-center text-sm text-ink-400">Buscando…</p>}
        {q && error && <p className="py-10 text-center text-sm text-red-600">Erro ao buscar: {error}</p>}
        {q && !loading && !error && articles.length === 0 && (
          <div className="py-16 text-center">
            <p className="text-ink-500">Nenhum resultado encontrado para "{q}".</p>
          </div>
        )}
        {q && !loading && articles.length > 0 && (
          <>
            <p className="mb-5 text-sm text-ink-500">
              {total} resultado{total !== 1 ? 's' : ''} para "<span className="font-semibold text-ink-700">{q}</span>"
            </p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {articles.map((a) => (
                <ArticleCard key={a.id} article={a} />
              ))}
            </div>
            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-3 text-sm text-ink-500">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="btn-secondary">Anterior</button>
                <span>Página {page} de {totalPages}</span>
                <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="btn-secondary">Próxima</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
