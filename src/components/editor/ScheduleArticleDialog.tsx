import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { supabase } from '@/services/supabase';
import type { Article } from '@/types';

const INPUT_CLASS =
  'mt-1 w-full rounded-md border border-ink-200 bg-white px-3 py-2 text-sm text-ink focus:border-brand-600 focus:outline-none';

function toLocalInputValue(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function ScheduleArticleDialog({
  article,
  onClose,
  onScheduled,
}: {
  article: Pick<Article, 'id' | 'title'>;
  onClose: () => void;
  onScheduled: () => void;
}) {
  const [when, setWhen] = useState(() => toLocalInputValue(new Date(Date.now() + 60 * 60 * 1000)));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const date = new Date(when);
    if (!when || Number.isNaN(date.getTime()) || date.getTime() <= Date.now()) {
      setError('Escolha uma data e hora no futuro.');
      return;
    }
    setSaving(true);
    setError(null);
    const { error: rpcError } = await supabase.rpc('schedule_article', {
      p_article_id: article.id,
      p_scheduled_for: date.toISOString(),
    });
    setSaving(false);
    if (rpcError) {
      setError('Não foi possível agendar a matéria. Tente novamente.');
      return;
    }
    onScheduled();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4" onClick={onClose}>
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="card w-full max-w-md space-y-4 p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-ink">Agendar publicação</h2>
            <p className="mt-1 text-sm text-ink-500">{article.title}</p>
          </div>
          <button type="button" onClick={onClose} className="btn-ghost p-1" aria-label="Fechar">
            <X size={18} />
          </button>
        </div>

        <label className="block text-sm font-medium text-ink">
          Data e hora da publicação
          <input
            type="datetime-local"
            value={when}
            min={toLocalInputValue(new Date())}
            onChange={(e) => setWhen(e.target.value)}
            className={INPUT_CLASS}
            required
          />
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancelar
          </button>
          <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
            {saving ? 'Agendando…' : 'Confirmar agendamento'}
          </button>
        </div>
      </form>
    </div>
  );
}
