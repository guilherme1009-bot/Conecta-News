import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Eye, Pencil, ChevronDown } from 'lucide-react';
import { supabase } from '@/services/supabase';
import type { Article, Profile } from '@/types';
import { ARTICLE_STATUS_LABELS, formatPtBrDateTime } from '@/utils/format';

export function ManageNewsPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      let q = supabase
        .from('articles')
        .select('id, title, slug, status, updated_at, published_at, category_id, author_id, profiles:profiles!articles_author_id_fkey(public_name, slug)')
        .order('updated_at', { ascending: false });
      if (statusFilter) q = q.eq('status', statusFilter);
      if (categoryFilter) q = q.eq('category_id', categoryFilter);
      if (search) q = q.ilike('title', `%${search}%`);
      const { data } = await q;
      if (active) {
        setArticles((data ?? []) as unknown as Article[]);
        setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [search, statusFilter, categoryFilter]);

  if (loading) return <p className="py-10 text-sm text-ink-400">Carregando…</p>;

  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold text-ink">Notícias</h1>
      <p className="mt-1 text-sm text-ink-500">Gerenciamento de todas as matérias do portal.</p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" size={16} />
          <input className="input pl-9" placeholder="Buscar..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input sm:w-44" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">Todos os estados</option>
          {Object.entries(ARTICLE_STATUS_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </div>

      <div className="mt-4 card overflow-hidden">
        {articles.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink-400">Nenhuma matéria encontrada.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-ink-100 bg-ink-50 text-left text-xs uppercase tracking-wide text-ink-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Título</th>
                <th className="hidden px-4 py-3 font-semibold sm:table-cell">Autor</th>
                <th className="hidden px-4 py-3 font-semibold lg:table-cell">Estado</th>
                <th className="hidden px-4 py-3 font-semibold lg:table-cell">Atualizada</th>
                <th className="px-4 py-3 text-right font-semibold">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {articles.map((a) => {
                const author = (a as Article & { profiles?: { public_name?: string; slug?: string } }).profiles;
                return (
                  <tr key={a.id} className="hover:bg-ink-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-ink">{a.title}</p>
                      <p className="text-xs text-ink-400 sm:hidden">{ARTICLE_STATUS_LABELS[a.status]}</p>
                    </td>
                    <td className="hidden px-4 py-3 text-ink-600 sm:table-cell">
                      {author?.public_name && <Link to={`/autor/${author.slug ?? ''}`} className="hover:text-brand">{author.public_name}</Link>}
                    </td>
                    <td className="hidden px-4 py-3 lg:table-cell"><span className="badge-brand">{ARTICLE_STATUS_LABELS[a.status]}</span></td>
                    <td className="hidden px-4 py-3 text-ink-500 lg:table-cell">{formatPtBrDateTime(a.updated_at)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {a.status === 'published' && <Link to={`/noticia/${a.slug}`} className="rounded-md p-2 text-ink-500 hover:bg-ink-100"><Eye size={16} /></Link>}
                        <Link to={`/jornalista/noticias/${a.id}/editar`} className="rounded-md p-2 text-brand-600 hover:bg-brand-50"><Pencil size={16} /></Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
