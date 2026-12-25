import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Clock, CheckSquare, Users, CalendarClock, ClipboardList, Tag } from 'lucide-react';
import { supabase } from '@/services/supabase';
import { useRole } from '@/hooks/useRole';
import { ARTICLE_STATUS_LABELS, formatPtBrDateTime, relativeTime } from '@/utils/format';
import type { Article, Profile } from '@/types';

export function EditorDashboard() {
  const { hasRole } = useRole();
  const [stats, setStats] = useState({ in_review: 0, draft: 0, scheduled: 0, published: 0, pending_profiles: 0 });
  const [reviewQueue, setReviewQueue] = useState<Article[]>([]);
  const [pendingJournalists, setPendingJournalists] = useState<Profile[]>([]);
  const [recent, setRecent] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      const [rev, drafts, sched, pub, pend, recentArts] = await Promise.all([
        supabase.from('articles').select('id', { count: 'exact', head: true }).eq('status', 'in_review'),
        supabase.from('articles').select('id', { count: 'exact', head: true }).eq('status', 'draft'),
        supabase.from('articles').select('id', { count: 'exact', head: true }).eq('status', 'scheduled'),
        supabase.from('articles').select('id', { count: 'exact', head: true }).eq('status', 'published'),
        supabase.from('profiles').select('id, public_name, email, created_at', { count: 'exact', head: false }).eq('approval_status', 'pending').order('created_at', { ascending: false }).limit(5),
        supabase.from('articles').select('id, title, slug, status, author_id, updated_at, profiles:profiles!articles_author_id_fkey(public_name)').order('updated_at', { ascending: false }).limit(10),
      ]);

      if (!active) return;
      setStats({
        in_review: rev.count ?? 0,
        draft: drafts.count ?? 0,
        scheduled: sched.count ?? 0,
        published: pub.count ?? 0,
        pending_profiles: pend.count ?? 0,
      });
      setReviewQueue(((recentArts.data ?? []) as unknown as Article[]).filter((a) => a.status === 'in_review').slice(0, 5));
      setPendingJournalists((pend.data ?? []) as Profile[]);
      setRecent((recentArts.data ?? []) as unknown as Article[]);
      setLoading(false);
    })();
    return () => { active = false; };
  }, []);

  if (loading) return <p className="py-10 text-sm text-ink-400">Carregando…</p>;

  const cards = [
    { label: 'Em revisão', value: stats.in_review, icon: CheckSquare, color: 'text-brand-600 bg-brand-50', to: '/redacao/revisao' },
    { label: 'Rascunhos', value: stats.draft, icon: FileText, color: 'text-ink-600 bg-ink-100', to: '/redacao/noticias' },
    { label: 'Agendadas', value: stats.scheduled, icon: CalendarClock, color: 'text-amber-600 bg-amber-50', to: '/redacao/agendamentos' },
    { label: 'Publicadas', value: stats.published, icon: Tag, color: 'text-green-600 bg-green-50', to: '/redacao/noticias' },
  ];

  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold text-ink">Dashboard da redação</h1>
      <p className="mt-1 text-sm text-ink-500">Visão geral do estado editorial do portal.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link key={c.label} to={c.to} className="card p-5 transition-colors hover:border-brand">
              <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-md ${c.color}`}>
                <Icon size={20} />
              </div>
              <p className="text-2xl font-bold text-ink">{c.value}</p>
              <p className="text-sm text-ink-500">{c.label}</p>
            </Link>
          );
        })}
      </div>

      {stats.pending_profiles > 0 && (
        <Link to="/redacao/jornalistas" className="mt-4 flex items-center gap-3 rounded-md border border-amber-200 bg-amber-50 p-4 hover:bg-amber-100">
          <Users className="text-amber-600" size={20} />
          <p className="text-sm font-medium text-amber-700">
            {stats.pending_profiles} solicitação(ões) de cadastro pendente(s).
          </p>
        </Link>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-ink">Fila de revisão</h2>
            <Link to="/redacao/revisao" className="text-sm text-brand-600 hover:underline">Ver todas</Link>
          </div>
          <div className="card divide-y divide-ink-100">
            {reviewQueue.length === 0 ? (
              <p className="p-6 text-sm text-ink-400">Nenhuma matéria aguardando revisão.</p>
            ) : (
              reviewQueue.map((a) => (
                <Link key={a.id} to={`/redacao/revisao?article=${a.id}`} className="block p-4 hover:bg-ink-50">
                  <p className="font-medium text-ink">{a.title}</p>
                  <p className="mt-0.5 text-xs text-ink-400">{formatPtBrDateTime(a.updated_at)}</p>
                </Link>
              ))
            )}
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-ink">Solicitações de jornalista</h2>
            <Link to="/redacao/jornalistas" className="text-sm text-brand-600 hover:underline">Ver todos</Link>
          </div>
          <div className="card divide-y divide-ink-100">
            {pendingJournalists.length === 0 ? (
              <p className="p-6 text-sm text-ink-400">Nenhuma solicitação pendente.</p>
            ) : (
              pendingJournalists.map((p) => (
                <div key={p.id} className="p-4">
                  <p className="font-medium text-ink">{p.public_name}</p>
                  <p className="text-xs text-ink-400">{p.email} · {relativeTime(p.created_at)}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="mb-3 font-display text-lg font-bold text-ink">Atividade recente</h2>
        <div className="card divide-y divide-ink-100">
          {recent.length === 0 ? (
            <p className="p-6 text-sm text-ink-400">Sem atividade recente.</p>
          ) : (
            recent.map((a) => (
              <div key={a.id} className="flex items-center justify-between p-4">
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{a.title}</p>
                  <p className="text-xs text-ink-400">
                    {(a as Article & { profiles?: { public_name?: string } }).profiles?.public_name ?? '—'} · {formatPtBrDateTime(a.updated_at)}
                  </p>
                </div>
                <span className="badge-brand ml-3 shrink-0">{ARTICLE_STATUS_LABELS[a.status]}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
