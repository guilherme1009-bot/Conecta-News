import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Eye, EyeOff } from 'lucide-react';
import { supabase } from '@/services/supabase';
import type { Category } from '@/types';

const empty = { name: '', slug: '', description: '', display_order: 0 };

export function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState<Record<string, string | number>>(empty);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('categories').select('*').order('display_order');
      setCategories((data ?? []) as Category[]);
      setLoading(false);
    })();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: form.name as string,
      slug: form.slug as string,
      description: (form.description as string) || null,
      display_order: Number(form.display_order) || 0,
    };
    if (editing) {
      await supabase.from('categories').update(payload).eq('id', editing.id);
    } else {
      await supabase.from('categories').insert(payload);
    }
    setShowForm(false);
    setEditing(null);
    setForm(empty);
    const { data } = await supabase.from('categories').select('*').order('display_order');
    setCategories((data ?? []) as Category[]);
  };

  const toggleActive = async (c: Category) => {
    await supabase.from('categories').update({ is_active: !c.is_active }).eq('id', c.id);
    setCategories((prev) => prev.map((p) => (p.id === c.id ? { ...p, is_active: !p.is_active } : p)));
  };

  const remove = async (id: string) => {
    if (!confirm('Desativar esta editoria? Matérias associadas não serão excluídas.')) return;
    await supabase.from('categories').update({ is_active: false }).eq('id', id);
    setCategories((prev) => prev.map((p) => (p.id === id ? { ...p, is_active: false } : p)));
  };

  if (loading) return <p className="py-10 text-sm text-ink-400">Carregando…</p>;

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-extrabold text-ink">Editorias</h1>
        <button onClick={() => { setEditing(null); setForm(empty); setShowForm(true); }} className="btn-primary"><Plus size={16} /> Nova editoria</button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="mt-6 card space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-ink">{editing ? 'Editar editoria' : 'Nova editoria'}</h2>
            <button type="button" onClick={() => setShowForm(false)} className="text-ink-400 hover:text-ink-600">✕</button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Nome *</label>
              <input className="input" value={form.name as string} onChange={(e) => setForm({ ...form, name: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })} required />
            </div>
            <div>
              <label className="label">Slug *</label>
              <input className="input font-mono text-sm" value={form.slug as string} onChange={(e) => setForm({ ...form, slug: e.target.value })} required />
            </div>
          </div>
          <div>
            <label className="label">Descrição</label>
            <textarea className="input min-h-16 resize-y" value={form.description as string} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <label className="label">Ordem de exibição</label>
            <input type="number" className="input w-32" value={form.display_order as number} onChange={(e) => setForm({ ...form, display_order: e.target.value })} />
          </div>
          <button type="submit" className="btn-primary">Salvar</button>
        </form>
      )}

      <div className="mt-6 card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-ink-100 bg-ink-50 text-left text-xs uppercase tracking-wide text-ink-500">
            <tr>
              <th className="px-4 py-3 font-semibold">Nome</th>
              <th className="hidden px-4 py-3 font-semibold sm:table-cell">Slug</th>
              <th className="hidden px-4 py-3 font-semibold sm:table-cell">Ordem</th>
              <th className="px-4 py-3 font-semibold">Ativa</th>
              <th className="px-4 py-3 text-right font-semibold">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {categories.map((c) => (
              <tr key={c.id} className="hover:bg-ink-50">
                <td className="px-4 py-3 font-medium text-ink">{c.name}</td>
                <td className="hidden px-4 py-3 font-mono text-xs text-ink-500 sm:table-cell">{c.slug}</td>
                <td className="hidden px-4 py-3 text-ink-500 sm:table-cell">{c.display_order}</td>
                <td className="px-4 py-3">
                  <button onClick={() => toggleActive(c)} className={`flex items-center gap-1 text-xs ${c.is_active ? 'text-green-600' : 'text-ink-400'}`}>
                    {c.is_active ? <Eye size={14} /> : <EyeOff size={14} />}
                    {c.is_active ? 'Sim' : 'Não'}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <button onClick={() => { setEditing(c); setForm({ name: c.name, slug: c.slug, description: c.description ?? '', display_order: c.display_order }); setShowForm(true); }} className="rounded-md p-2 text-brand-600 hover:bg-brand-50"><Pencil size={16} /></button>
                    <button onClick={() => remove(c.id)} className="rounded-md p-2 text-red-500 hover:bg-red-50"><Trash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
