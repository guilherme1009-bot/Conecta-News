import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Search, Calendar } from 'lucide-react';
import { supabase } from '@/services/supabase';
import { useAuth } from '@/hooks/useAuth';
import { useCategories } from '@/hooks/useCategories';
import type { Pitch } from '@/types';
import { PITCH_STATUS_LABELS, PITCH_PRIORITY_LABELS, formatPtBrDate } from '@/utils/format';

export function PitchesPage() {
  const { profile } = useAuth();
  const { categories } = useCategories();
  const [pitches, setPitches] = useState<Pitch[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Pitch | null>(null);
  const [search, setSearch] = useState('');

  const empty = { title: '', description: '', category_id: '', assignee_id: '', priority: 'normal', status: 'planned', due_date: '', notes: '' };
  const [form, setForm] = useState<Record<string, string>>(empty);

  useEffect(() => {
    let active = true;
    (async () => {
      const { data } = await supabase
        .from('pitches')
        .select('*, categories:categories!pitches_category_id_fkey(name, slug), profiles:profiles!pitches_assignee_id_fkey(public_name, slug)')
        .order('created_at', { ascending: false });
      if (active) {
        setPitches((data ?? []) as Pitch[]);
        setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const startEdit = (p: Pitch) => {
    setEditing(p);
    setForm({
      title: p.title,
      description: p.description ?? '',
      category_id: p.category_id ?? '',
      assignee_id: p.assignee_id ?? '',
      priority: p.priority,
      status: p.status,
      due_date: p.due_date ?? '',
      notes: p.notes ?? '',
    });
    setShowForm(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.id) return;
    const payload = {
      title: form.title,
      description: form.description || null,
      category_id: form.category_id || null,
      assignee_id: form.assignee_id || null,
      priority: form.priority,
      status: form.status,
      due_date: form.due_date || null,
      notes: form.notes || null,
      created_by: editing?.created_by ?? profile.id,
    };
    if (editing) {
      await supabase.from('pitches').update(payload).eq('id', editing.id);
    } else {
      await supabase.from('pitches').insert(payload);
    }
    setShowForm(false);
    setEditing(null);
    setForm(empty);
    const { data } = await supabase
      .from('pitches')
      .select('*, categories:categories!pitches_category_id_fkey(name, slug), profiles:profiles!pitches_assignee_id_fkey(public_name, slug)')
      .order('created_at', { ascending: false });
    setPitches((data ?? []) as Pitch[]);
  };

  const remove = async (id: string) => {
    await supabase.from('pitches').delete().eq('id', id);
    setPitches((prev) => prev.filter((p) => p.id !== id));
  };

  const filtered = pitches.filter((p) =>
    p.title.toLowerCase().includes(search.toLowerCase()),
  );

  if (loading) return <p className="py-10 text-sm text-ink-400">Carregando…</p>;

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-extrabold text-ink">Pautas</h1>
        <button onClick={() => { setEditing(null); setForm(empty); setShowForm(true); }} className="btn-primary">
          <Plus size={16} /> Nova pauta
        </button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="mt-6 card space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-ink">{editing ? 'Editar pauta' : 'Nova pauta'}</h2>
            <button type="button" onClick={() => setShowForm(false)} className="text-ink-400 hover:text-ink-600">✕</button>
          </div>
          <div>
            <label className="label">Título *</label>
            <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div>
            <label className="label">Descrição</label>
            <textarea className="input min-h-20 resize-y" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label">Editoria</label>
              <select className="input" value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
                <option value="">—</option>
                {categories.filter((c) => c.slug !== 'ultimas').map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Prioridade</label>
              <select className="input" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                {Object.entries(PITCH_PRIORITY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Estado</label>
              <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {Object.entries(PITCH_STATUS_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Prazo</label>
              <input type="date" className="input" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} />
            </div>
            <div>
              <label className="label">Responsável (ID do usuário)</label>
              <input className="input" value={form.assignee_id} onChange={(e) => setForm({ ...form, assignee_id: e.target.value })} placeholder="UUID do jornalista" />
            </div>
          </div>
          <div>
            <label className="label">Observações internas</label>
            <textarea className="input min-h-16 resize-y" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <button type="submit" className="btn-primary">Salvar</button>
        </form>
      )}

      <div className="mt-6">
        <div className="relative mb-4 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" size={16} />
          <input className="input pl-9" placeholder="Buscar pautas..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        <div className="card overflow-hidden">
          {filtered.length === 0 ? (
            <p className="p-8 text-center text-sm text-ink-400">Nenhuma pauta cadastrada.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="border-b border-ink-100 bg-ink-50 text-left text-xs uppercase tracking-wide text-ink-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Título</th>
                  <th className="hidden px-4 py-3 font-semibold sm:table-cell">Prioridade</th>
                  <th className="hidden px-4 py-3 font-semibold lg:table-cell">Estado</th>
                  <th className="hidden px-4 py-3 font-semibold lg:table-cell">Prazo</th>
                  <th className="px-4 py-3 text-right font-semibold">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-ink-50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-ink">{p.title}</p>
                      {p.categories && <p className="text-xs text-ink-400">{p.categories.name}</p>}
                    </td>
                    <td className="hidden px-4 py-3 sm:table-cell">
                      <span className="badge-ink">{PITCH_PRIORITY_LABELS[p.priority]}</span>
                    </td>
                    <td className="hidden px-4 py-3 lg:table-cell">
                      <span className="badge-brand">{PITCH_STATUS_LABELS[p.status]}</span>
                    </td>
                    <td className="hidden px-4 py-3 text-ink-500 lg:table-cell">
                      {p.due_date && <span className="flex items-center gap-1"><Calendar size={14} /> {formatPtBrDate(p.due_date)}</span>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => startEdit(p)} className="rounded-md p-2 text-brand-600 hover:bg-brand-50"><Pencil size={16} /></button>
                        <button onClick={() => remove(p.id)} className="rounded-md p-2 text-red-500 hover:bg-red-50"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
