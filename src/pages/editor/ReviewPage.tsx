import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { ArrowLeft, Check, X, MessageSquare, Send, CalendarClock } from 'lucide-react';
import { supabase } from '@/services/supabase';
import { sanitizeArticleHtml } from '@/utils/sanitize';
import type { Article, EditorialComment, Profile } from '@/types';
import { ARTICLE_STATUS_LABELS, formatPtBrDateTime } from '@/utils/format';
import { ScheduleArticleDialog } from '@/components/editor/ScheduleArticleDialog';

export function ReviewPage() {
  const [params, setParams] = useSearchParams();
  const articleId = params.get('article');
  const [queue, setQueue] = useState<Article[]>([]);
  const [current, setCurrent] = useState<(Article & { profiles?: Pick<Profile, 'public_name' | 'slug' | 'photo_url'> | null }) | null>(null);
  const [comments, setComments] = useState<EditorialComment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [scheduling, setScheduling] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('articles')
        .select('id, title, slug, status, updated_at, created_at, profiles:profiles!articles_author_id_fkey(public_name, slug, photo_url)')
        .eq('status', 'in_review')
        .order('updated_at', { ascending: true });
      setQueue((data ?? []) as unknown as Article[]);
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (!articleId) return;
    (async () => {
      const { data } = await supabase
        .from('articles')
        .select('*, profiles:profiles!articles_author_id_fkey(public_name, slug, photo_url)')
        .eq('id', articleId)
        .maybeSingle();
      setCurrent(data as (Article & { profiles?: Pick<Profile, 'public_name' | 'slug' | 'photo_url'> | null }) | null);

      const { data: cmts } = await supabase
        .from('editorial_comments')
        .select('*, profiles:profiles!editorial_comments_author_id_fkey(public_name, photo_url)')
        .eq('article_id', articleId)
        .order('created_at', { ascending: true });
      setComments((cmts ?? []) as EditorialComment[]);
    })();
  }, [articleId]);

  const setStatus = async (status: string, reason?: string) => {
    if (!current) return;
    setBusy(true);
    setError('');
    const { error } = await supabase.rpc('set_article_status', {
      p_article_id: current.id,
      p_status: status,
      p_reason: reason ?? null,
    });
    if (error) {
      setError(error.message);
    } else {
      setParams({});
      setCurrent(null);
      const { data } = await supabase
        .from('articles')
        .select('id, title, slug, status, updated_at')
        .eq('status', 'in_review')
        .order('updated_at', { ascending: true });
      setQueue((data ?? []) as unknown as Article[]);
    }
    setBusy(false);
  };

  const publish = async () => {
    if (!current) return;
    setBusy(true);
    setError('');
    const { error } = await supabase.rpc('publish_article', { p_article_id: current.id });
    if (error) {
      setError(error.message);
    } else {
      setParams({});
      setCurrent(null);
      const { data } = await supabase
        .from('articles')
        .select('id, title, slug, status, updated_at')
        .eq('status', 'in_review')
        .order('updated_at', { ascending: true });
      setQueue((data ?? []) as unknown as Article[]);
    }
    setBusy(false);
  };

  const addComment = async () => {
    if (!current || !newComment.trim()) return;
    const { data: profile } = await supabase.from('profiles').select('id').eq('id', (await supabase.auth.getUser()).data.user?.id ?? '').maybeSingle();
    const uid = (await supabase.auth.getUser()).data.user?.id;
    if (!uid) return;
    const { data } = await supabase
      .from('editorial_comments')
      .insert({ article_id: current.id, author_id: uid, comment: newComment.trim() })
      .select('*, profiles:profiles!editorial_comments_author_id_fkey(public_name, photo_url)')
      .single();
    if (data) {
      setComments((prev) => [...prev, data as EditorialComment]);
      setNewComment('');
    }
  };

  if (loading) return <p className="py-10 text-sm text-ink-400">Carregando…</p>;

  if (current) {
    return (
      <div>
        <button onClick={() => setParams({})} className="mb-4 inline-flex items-center gap-1 text-sm text-brand-600 hover:underline">
          <ArrowLeft size={14} /> Voltar à fila
        </button>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <h1 className="font-display text-2xl font-extrabold text-ink">{current.title}</h1>
            <p className="mt-1 text-sm text-ink-500">
              {current.profiles?.public_name ?? '—'} · {ARTICLE_STATUS_LABELS[current.status]} · {formatPtBrDateTime(current.updated_at)}
            </p>
            <div className="prose-editoral mt-6" dangerouslySetInnerHTML={{ __html: sanitizeArticleHtml(current.body) }} />
          </div>

          <aside className="space-y-4">
            <div className="card p-4">
              <h3 className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-ink-700">Ações editoriais</h3>
              <div className="space-y-2">
                <button onClick={publish} disabled={busy} className="btn-primary w-full"><Check size={16} /> Aprovar e publicar</button>
                <button onClick={() => setScheduling(true)} disabled={busy} className="btn-secondary w-full">
                  <CalendarClock size={16} /> Agendar publicação
                </button>
                <button onClick={() => setStatus('changes_requested', 'Solicitar alterações')} disabled={busy} className="btn-secondary w-full">
                  <MessageSquare size={16} /> Solicitar alterações
                </button>
                <button onClick={() => setStatus('rejected', 'Matéria recusada')} disabled={busy} className="btn-secondary w-full text-red-600">
                  <X size={16} /> Recusar
                </button>
              </div>
              {error && <p className="mt-2 rounded-md bg-red-50 p-2 text-xs text-red-700">{error}</p>}
            </div>

            <div className="card p-4">
              <h3 className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-ink-700">Comentários internos</h3>
              <div className="space-y-3">
                {comments.length === 0 && <p className="text-sm text-ink-400">Sem comentários.</p>}
                {comments.map((c) => (
                  <div key={c.id} className="border-l-2 border-brand-100 pl-3">
                    <p className="text-xs font-medium text-ink-700">{c.profiles?.public_name ?? '—'}</p>
                    <p className="text-sm text-ink-600">{c.comment}</p>
                    <p className="text-xs text-ink-400">{formatPtBrDateTime(c.created_at)}</p>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <input className="input flex-1" value={newComment} onChange={(e) => setNewComment(e.target.value)} placeholder="Comentar..." />
                <button onClick={addComment} className="btn-secondary"><Send size={16} /></button>
              </div>
            </div>
          </aside>
        </div>
        {scheduling && (
          <ScheduleArticleDialog
            article={current}
            onClose={() => setScheduling(false)}
            onScheduled={() => {
              setScheduling(false);
              setQueue((prev) => prev.filter((a) => a.id !== current.id));
              setParams({});
              setCurrent(null);
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold text-ink">Revisão editorial</h1>
      <p className="mt-1 text-sm text-ink-500">Matérias enviadas para revisão.</p>
      <div className="mt-6 card divide-y divide-ink-100">
        {queue.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink-400">Nenhuma matéria na fila.</p>
        ) : (
          queue.map((a) => (
            <Link key={a.id} to={`/redacao/revisao?article=${a.id}`} className="flex items-center justify-between p-4 hover:bg-ink-50">
              <div className="min-w-0">
                <p className="truncate font-medium text-ink">{a.title}</p>
                <p className="text-xs text-ink-400">
                  {(a as Article & { profiles?: { public_name?: string } }).profiles?.public_name ?? '—'} · {formatPtBrDateTime(a.updated_at)}
                </p>
              </div>
              <span className="badge-brand ml-3 shrink-0">Revisar</span>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
