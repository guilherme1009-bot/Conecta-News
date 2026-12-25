import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, X, Clock, Eye } from 'lucide-react';
import { supabase } from '@/services/supabase';
import type { Profile } from '@/types';
import { APPROVAL_STATUS_LABELS, relativeTime, formatPtBrDate } from '@/utils/format';

export function ManageJournalistsPage() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });
      setProfiles((data ?? []) as Profile[]);
      setLoading(false);
    })();
  }, []);

  const approve = async (id: string, status: string) => {
    const { error } = await supabase.rpc('approve_journalist', { p_user_id: id, p_status: status });
    if (!error) {
      setProfiles((prev) => prev.map((p) => (p.id === id ? { ...p, approval_status: status as Profile['approval_status'] } : p)));
    }
  };

  const filtered = profiles.filter((p) =>
    p.public_name.toLowerCase().includes(filter.toLowerCase()) ||
    p.email.toLowerCase().includes(filter.toLowerCase()),
  );

  if (loading) return <p className="py-10 text-sm text-ink-400">Carregando…</p>;

  const pending = filtered.filter((p) => p.approval_status === 'pending');
  const others = filtered.filter((p) => p.approval_status !== 'pending');

  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold text-ink">Jornalistas</h1>
      <p className="mt-1 text-sm text-ink-500">Aprovação e gestão de cadastros.</p>

      <input className="input mt-4 max-w-sm" placeholder="Buscar..." value={filter} onChange={(e) => setFilter(e.target.value)} />

      {pending.length > 0 && (
        <div className="mt-6">
          <h2 className="mb-3 font-display text-lg font-bold text-ink">Pendentes</h2>
          <div className="card divide-y divide-ink-100">
            {pending.map((p) => (
              <div key={p.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium text-ink">{p.public_name}</p>
                  <p className="text-xs text-ink-400">{p.email} · {relativeTime(p.created_at)}</p>
                  {p.bio && <p className="mt-1 line-clamp-2 text-sm text-ink-500">{p.bio}</p>}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => approve(p.id, 'approved')} className="btn-primary text-sm"><Check size={16} /> Aprovar</button>
                  <button onClick={() => approve(p.id, 'rejected')} className="btn-secondary text-red-600 text-sm"><X size={16} /> Recusar</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-8">
        <h2 className="mb-3 font-display text-lg font-bold text-ink">Todos</h2>
        <div className="card divide-y divide-ink-100">
          {others.length === 0 ? (
            <p className="p-6 text-sm text-ink-400">Nenhum jornalista cadastrado.</p>
          ) : (
            others.map((p) => (
              <div key={p.id} className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  {p.photo_url ? (
                    <img src={p.photo_url} alt={p.public_name} className="h-10 w-10 rounded-full object-cover" />
                  ) : (
                    <div className="h-10 w-10 rounded-full bg-brand-100 text-center text-sm font-bold leading-10 text-brand-700">{p.public_name.charAt(0)}</div>
                  )}
                  <div>
                    <Link to={`/autor/${p.slug ?? p.id}`} className="font-medium text-ink hover:text-brand">{p.public_name}</Link>
                    <p className="text-xs text-ink-400">{p.email} · {formatPtBrDate(p.created_at)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`badge ${p.approval_status === 'approved' ? 'bg-green-50 text-green-700' : p.approval_status === 'suspended' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'}`}>
                    {APPROVAL_STATUS_LABELS[p.approval_status]}
                  </span>
                  {p.approval_status === 'approved' && (
                    <button onClick={() => approve(p.id, 'suspended')} className="btn-ghost text-amber-600 text-sm"><Clock size={14} /> Suspender</button>
                  )}
                  {p.approval_status === 'suspended' && (
                    <button onClick={() => approve(p.id, 'approved')} className="btn-ghost text-green-600 text-sm"><Check size={14} /> Reativar</button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
