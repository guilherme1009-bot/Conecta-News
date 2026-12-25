import { useEffect, useState } from 'react';
import { supabase } from '@/services/supabase';
import type { AuditLog } from '@/types';
import { formatPtBrDateTime } from '@/utils/format';

export function AuditPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('audit_logs')
        .select('*, profiles:profiles!audit_logs_actor_id_fkey(public_name, slug)')
        .order('created_at', { ascending: false })
        .limit(100);
      setLogs((data ?? []) as AuditLog[]);
      setLoading(false);
    })();
  }, []);

  if (loading) return <p className="py-10 text-sm text-ink-400">Carregando…</p>;

  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold text-ink">Auditoria</h1>
      <p className="mt-1 text-sm text-ink-500">Registro de ações administrativas e editoriais.</p>

      <div className="mt-6 card divide-y divide-ink-100">
        {logs.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink-400">Nenhum registro de auditoria.</p>
        ) : (
          logs.map((l) => (
            <div key={l.id} className="p-4">
              <div className="flex items-center justify-between">
                <p className="font-medium text-ink">{l.action}</p>
                <span className={`badge ${l.result === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>{l.result}</span>
              </div>
              <p className="mt-1 text-sm text-ink-500">
                {l.profiles?.public_name ?? '—'} · {l.resource} {l.resource_id && `#${l.resource_id.slice(0, 8)}`}
              </p>
              {l.justification && <p className="mt-1 text-sm text-ink-400">{l.justification}</p>}
              <p className="mt-1 text-xs text-ink-400">{formatPtBrDateTime(l.created_at)}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
