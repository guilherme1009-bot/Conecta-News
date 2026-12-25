import { useCallback, useEffect, useState } from 'react';
import { CalendarClock, CalendarPlus, X } from 'lucide-react';
import { supabase } from '@/services/supabase';
import type { Article } from '@/types';
import { formatPtBrDateTime } from '@/utils/format';
import { ScheduleArticleDialog } from '@/components/editor/ScheduleArticleDialog';

const ARTICLE_SELECT =
  'id, title, slug, status, scheduled_for, updated_at, profiles:profiles!articles_author_id_fkey(public_name)';

export function SchedulingPage() {
  const [approved, setApproved] = useState<Article[]>([]);
  const [scheduled, setScheduled] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [target, setTarget] = useState<Article | null>(null);

  const loadArticles = useCallback(async () => {
    const [approvedRes, scheduledRes] = await Promise.all([
      supabase.from('articles').select(ARTICLE_SELECT).eq('status', 'approved').order('updated_at', { ascending: false }),
      supabase.from('articles').select(ARTICLE_SELECT).eq('status', 'scheduled').order('scheduled_for', { ascending: true }),
    ]);
    if (approvedRes.error || scheduledRes.error) {
      setLoadError('Não foi possível carregar as matérias. Atualize a página.');
    } else {
      setLoadError(null);
    }
    setApproved((approvedRes.data ?? []) as unknown as Article[]);
    setScheduled((scheduledRes.data ?? []) as unknown as Article[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadArticles();
  }, [loadArticles]);

  const cancelSchedule = async (id: string) => {
    const { error } = await supabase.rpc('set_article_status', {
      p_article_id: id,
      p_status: 'approved',
      p_reason: 'Agendamento cancelado',
    });
    if (error) {
      setLoadError('Não foi possível cancelar o agendamento. Tente novamente.');
      return;
    }
    void loadArticles();
  };

  if (loading) return <p className="py-10 text-sm text-ink-400">Carregando…</p>;

  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold text-ink">Agendamentos</h1>
      <p className="mt-1 text-sm text-ink-500">
        Escolha uma matéria aprovada e defina quando ela será publicada automaticamente.
      </p>

      {loadError && (
        <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{loadError}</div>
      )}

      <section className="mt-6">
        <h2 className="font-display text-lg font-bold text-ink">Prontas para agendar</h2>
        <div className="mt-3 card divide-y divide-ink-100">
          {approved.length === 0 ? (
            <p className="p-8 text-center text-sm text-ink-400">Nenhuma matéria aprovada aguardando agendamento.</p>
          ) : (
            approved.map((a) => (
              <div key={a.id} className="flex items-center justify-between gap-4 p-4">
                <p className="font-medium text-ink">{a.title}</p>
                <button onClick={() => setTarget(a)} className="btn-primary text-sm">
                  <CalendarPlus size={16} /> Agendar
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-lg font-bold text-ink">Agendadas</h2>
        <div className="mt-3 card divide-y divide-ink-100">
          {scheduled.length === 0 ? (
            <p className="p-8 text-center text-sm text-ink-400">Nenhuma matéria agendada.</p>
          ) : (
            scheduled.map((a) => (
              <div key={a.id} className="flex items-center justify-between gap-4 p-4">
                <div className="flex items-center gap-3">
                  <CalendarClock className="text-brand-600" size={20} />
                  <div>
                    <p className="font-medium text-ink">{a.title}</p>
                    <p className="text-xs text-ink-400">Agendada para {formatPtBrDateTime(a.scheduled_for)}</p>
                  </div>
                </div>
                <button onClick={() => cancelSchedule(a.id)} className="btn-secondary text-red-600">
                  <X size={16} /> Cancelar
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      {target && (
        <ScheduleArticleDialog
          article={target}
          onClose={() => setTarget(null)}
          onScheduled={() => {
            setTarget(null);
            void loadArticles();
          }}
        />
      )}
    </div>
  );
}
