import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Clock, CheckCircle2, AlertCircle, Plus } from 'lucide-react';
import { supabase } from '@/services/supabase';
import { useAuth } from '@/hooks/useAuth';
import type { Article, NotificationItem } from '@/types';
import { ARTICLE_STATUS_LABELS, formatPtBrDateTime, relativeTime } from '@/utils/format';

export function JournalistDashboard() {
  const { profile } = useAuth();
  const [counts, setCounts] = useState({ draft: 0, in_review: 0, published: 0, changes_requested: 0 });
  const [recent, setRecent] = useState<Article[]>([]);
  const [notifs, setNotifs] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile?.id) return;
    let active = true;
    (async () => {
      const uid = profile.id;
      const { data: articles } = await supabase
        .from('articles')
        .select('id, title, slug, status, updated_at, published_at')
        .eq('author_id', uid)
        .order('updated_at', { ascending: false })
        .limit(10);

      if (!active) return;
      const list = (articles ?? []) as Article[];
      setRecent(list);
      setCounts({
        draft: list.filter((a) => a.status === 'draft').length,
        in_review: list.filter((a) => a.status === 'in_review').length,
        published: list.filter((a) => a.status === 'published').length,
        changes_requested: list.filter((a) => a.status === 'changes_requested').length,
      });

      const { data: n } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', uid)
        .order('created_at', { ascending: false })
        .limit(5);
      if (active) {
        setNotifs((n ?? []) as NotificationItem[]);
        setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [profile?.id]);

  if (loading) return <p className="py-10 text-sm text-ink-400">Carregando…</p>;

  const cards = [
    { label: 'Rascunhos', value: counts.draft, icon: FileText, color: 'text-ink-600 bg-ink-100' },
    { label: 'Em revisão', value: counts.in_review, icon: Clock, color: 'text-brand-600 bg-brand-50' },
    { label: 'Alterações solicitadas', value: counts.changes_requested, icon: AlertCircle, color: 'text-amber-600 bg-amber-50' },
    { label: 'Publicadas', value: counts.published, icon: CheckCircle2, color: 'text-green-600 bg-green-50' },
  ];

  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-ink">Olá, {profile?.public_name}</h1>
          <p className="text-sm text-ink-500">
            {profile?.approval_status === 'pending' && 'Seu cadastro está em análise.'}
            {profile?.approval_status === 'approved' && 'Você está aprovado e pode enviar reportagens.'}
            {profile?.approval_status === 'rejected' && 'Seu cadastro foi recusado.'}
            {profile?.approval_status === 'suspended' && 'Seu acesso está suspenso.'}
          </p>
        </div>
        <Link to="/jornalista/noticias/nova" className="btn-primary"><Plus size={16} /> Nova notícia</Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="card p-5">
              <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-md ${c.color}`}>
                <Icon size={20} />
              </div>
              <p className="text-2xl font-bold text-ink">{c.value}</p>
              <p className="text-sm text-ink-500">{c.label}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h2 className="mb-3 font-display text-lg font-bold text-ink">Suas matérias recentes</h2>
          <div className="card divide-y divide-ink-100">
            {recent.length === 0 ? (
              <p className="p-6 text-sm text-ink-400">Você ainda não criou nenhuma matéria.</p>
            ) : (
              recent.map((a) => (
                <Link key={a.id} to={`/jornalista/noticias/${a.id}/editar`} className="flex items-center justify-between p-4 hover:bg-ink-50">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-ink">{a.title}</p>
                    <p className="text-xs text-ink-400">Atualizada em {formatPtBrDateTime(a.updated_at)}</p>
                  </div>
                  <span className="badge-brand ml-3 shrink-0">{ARTICLE_STATUS_LABELS[a.status]}</span>
                </Link>
              ))
            )}
          </div>
        </div>

        <div>
          <h2 className="mb-3 font-display text-lg font-bold text-ink">Notificações</h2>
          <div className="card divide-y divide-ink-100">
            {notifs.length === 0 ? (
              <p className="p-6 text-sm text-ink-400">Sem notificações.</p>
            ) : (
              notifs.map((n) => (
                <div key={n.id} className={`p-4 ${!n.is_read ? 'bg-brand-50/40' : ''}`}>
                  <p className="text-sm font-medium text-ink">{n.title}</p>
                  {n.body && <p className="mt-0.5 text-xs text-ink-500">{n.body}</p>}
                  <p className="mt-1 text-xs text-ink-400">{relativeTime(n.created_at)}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
