import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Pencil, Search, Eye, Copy } from 'lucide-react';
import { supabase } from '@/services/supabase';
import { useAuth } from '@/hooks/useAuth';
import type { Article } from '@/types';
import { ARTICLE_STATUS_LABELS, formatPtBrDateTime, slugify } from '@/utils/format';

export function MyNewsPage() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    if (!profile?.id) return;
    let active = true;
    (async () => {
      let q = supabase
        .from('articles')
        .select('id, title, slug, status, updated_at, published_at')
        .eq('author_id', profile.id)
        .order('updated_at', { ascending: false });
      if (statusFilter) q = q.eq('status', statusFilter);
      if (search) q = q.ilike('title', `%${search}%`);
      const { data } = await q;
      if (active) {
        setArticles((data ?? []) as Article[]);
        setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [profile?.id, search, statusFilter]);

  const duplicate = async (a: Article) => {
    const newSlug = `${slugify(a.title)}-${Date.now().toString().slice(-4)}`;
    const { data, error } = await supabase
      .from('articles')
      .insert({
        title: `${a.title} (cópia)`,
        slug: newSlug,
        body: a.body,
        excerpt: a.excerpt,
        author_id: profile?.id,
        status: 'draft',
      })
      .select('id, slug')
      .single();
    if (!error && data) navigate(`/jornalista/noticias/${data.id}/editar`);
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-extrabold text-ink">Minhas notícias</h1>
        <Link to="/jornalista/noticias/nova" className="btn-primary"><Plus size={16} /> Nova notícia</Link>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" size={16} />
          <input className="input pl-9" placeholder="Buscar pelo título..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input sm:w-48" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">Todos os estados</option>
          {Object.entries(ARTICLE_STATUS_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </div>

      <div className="mt-4 card overflow-hidden">
        {loading ? (
          <p className="p-6 text-sm text-ink-400">Carregando…</p>
        ) : articles.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink-400">Nenhuma matéria encontrada.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-ink-100 bg-ink-50 text-left text-xs uppercase tracking-wide text-ink-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Título</th>
                <th className="hidden px-4 py-3 font-semibold sm:table-cell">Estado</th>
                <th className="hidden px-4 py-3 font-semibold lg:table-cell">Atualizada</th>
                <th className="px-4 py-3 text-right font-semibold">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {articles.map((a) => (
                <tr key={a.id} className="hover:bg-ink-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink">{a.title}</p>
                    <p className="text-xs text-ink-400 sm:hidden">{ARTICLE_STATUS_LABELS[a.status]}</p>
                  </td>
                  <td className="hidden px-4 py-3 sm:table-cell">
                    <span className="badge-brand">{ARTICLE_STATUS_LABELS[a.status]}</span>
                  </td>
                  <td className="hidden px-4 py-3 text-ink-500 lg:table-cell">{formatPtBrDateTime(a.updated_at)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      {a.status === 'published' && (
                        <Link to={`/noticia/${a.slug}`} className="rounded-md p-2 text-ink-500 hover:bg-ink-100" title="Visualizar"><Eye size={16} /></Link>
                      )}
                      <Link to={`/jornalista/noticias/${a.id}/editar`} className="rounded-md p-2 text-brand-600 hover:bg-brand-50" title="Editar"><Pencil size={16} /></Link>
                      <button onClick={() => duplicate(a)} className="rounded-md p-2 text-ink-500 hover:bg-ink-100" title="Duplicar"><Copy size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
