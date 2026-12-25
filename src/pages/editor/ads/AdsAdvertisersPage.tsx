import { useEffect, useState, useCallback } from 'react';
import { Building2, Pencil, Plus, Power, X } from 'lucide-react';
import { supabase } from '@/services/supabase';
import type { AdAdvertiser } from './adsShared';
import { logAdsAction } from './adsShared';
import { formatPtBrDate } from '@/utils/format';

const EMPTY = { company_name: '', contact_name: '', email: '', phone: '', cnpj: '', notes: '', status: 'active' as const };

export function AdsAdvertisersPage() {
  const [advertisers, setAdvertisers] = useState<AdAdvertiser[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<null | 'new' | AdAdvertiser>(null);
  const [form, setForm] = useState({ ...EMPTY });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('ads_advertisers').select('*').order('created_at', { ascending: false });
    setAdvertisers((data ?? []) as AdAdvertiser[]);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const openNew = () => { setForm({ ...EMPTY }); setModal('new'); };
  const openEdit = (a: AdAdvertiser) => {
    setForm({
      company_name: a.company_name, contact_name: a.contact_name ?? '', email: a.email ?? '',
      phone: a.phone ?? '', cnpj: a.cnpj ?? '', notes: a.notes ?? '', status: a.status,
    });
    setModal(a);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.company_name.trim().length < 2) { setError('Informe o nome da empresa.'); return; }
    setSaving(true);
    try {
      if (modal === 'new') {
        const { data, error: err } = await supabase
          .from('ads_advertisers')
          .insert({
            company_name: form.company_name.trim(),
            contact_name: form.contact_name.trim() || null,
            email: form.email.trim() || null,
            phone: form.phone.trim() || null,
            cnpj: form.cnpj.trim() || null,
            notes: form.notes.trim() || null,
            status: form.status,
          })
          .select('id')
          .single();
        if (err) throw err;
        await logAdsAction('ads_advertiser_create', (data as { id: string }).id, form.company_name.trim());
        setMsg('Anunciante cadastrado com sucesso.');
      } else if (modal) {
        const { error: err } = await supabase
          .from('ads_advertisers')
          .update({
            company_name: form.company_name.trim(),
            contact_name: form.contact_name.trim() || null,
            email: form.email.trim() || null,
            phone: form.phone.trim() || null,
            cnpj: form.cnpj.trim() || null,
            notes: form.notes.trim() || null,
            status: form.status,
            updated_at: new Date().toISOString(),
          })
          .eq('id', modal.id);
        if (err) throw err;
        await logAdsAction('ads_advertiser_update', modal.id, form.company_name.trim());
        setMsg('Anunciante atualizado.');
      }
      setModal(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao salvar anunciante.');
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (a: AdAdvertiser) => {
    const next = a.status === 'active' ? 'inactive' : 'active';
    const { error: err } = await supabase
      .from('ads_advertisers')
      .update({ status: next, updated_at: new Date().toISOString() })
      .eq('id', a.id);
    if (err) { setError(err.message); return; }
    await logAdsAction('ads_advertiser_toggle', a.id, `status=${next}`);
    setMsg(next === 'active' ? 'Anunciante reativado.' : 'Anunciante desativado.');
    await load();
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-ink">Anunciantes</h1>
          <p className="mt-1 text-sm text-ink-500">Cadastro e administração de anunciantes do Conecta Ads.</p>
        </div>
        <button onClick={openNew} className="btn-primary"><Plus size={16} /> Novo anunciante</button>
      </div>

      {msg && <p className="mt-4 rounded-md bg-green-50 p-3 text-sm text-green-700">{msg}</p>}
      {error && <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {loading ? (
        <p className="py-10 text-sm text-ink-400">Carregando…</p>
      ) : advertisers.length === 0 ? (
        <div className="mt-6 card p-10 text-center">
          <Building2 size={32} className="mx-auto text-ink-200" />
          <p className="mt-3 text-ink-500">Nenhum anunciante cadastrado ainda.</p>
          <button onClick={openNew} className="btn-primary mt-4"><Plus size={16} /> Cadastrar primeiro anunciante</button>
        </div>
      ) : (
        <div className="mt-6 card divide-y divide-ink-100">
          {advertisers.map((a) => (
            <div key={a.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="font-medium text-ink">
                  {a.company_name}
                  {a.status === 'inactive' && <span className="ml-2 rounded-full bg-ink-100 px-2 py-0.5 text-xs text-ink-500">Inativo</span>}
                </p>
                <p className="text-xs text-ink-400">
                  {a.contact_name ?? '—'} · {a.email ?? '—'} · {a.phone ?? '—'} · cadastrado em {formatPtBrDate(a.created_at)}
                </p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => openEdit(a)} className="btn-secondary text-sm"><Pencil size={14} /> Editar</button>
                <button onClick={() => toggleStatus(a)} className="btn-ghost text-sm text-ink-500">
                  <Power size={14} /> {a.status === 'active' ? 'Desativar' : 'Reativar'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4" onClick={() => setModal(null)}>
          <form onSubmit={save} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-extrabold text-ink">
                {modal === 'new' ? 'Novo anunciante' : 'Editar anunciante'}
              </h2>
              <button type="button" onClick={() => setModal(null)} className="rounded-md p-1.5 text-ink-400 hover:bg-ink-50"><X size={18} /></button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="label" htmlFor="adv-company">Nome da empresa *</label>
                <input id="adv-company" className="input" value={form.company_name} onChange={(e) => setForm({ ...form, company_name: e.target.value })} required />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="adv-contact">Responsável</label>
                  <input id="adv-contact" className="input" value={form.contact_name} onChange={(e) => setForm({ ...form, contact_name: e.target.value })} />
                </div>
                <div>
                  <label className="label" htmlFor="adv-phone">Telefone</label>
                  <input id="adv-phone" className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="adv-email">E-mail</label>
                  <input id="adv-email" type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
                <div>
                  <label className="label" htmlFor="adv-cnpj">CNPJ (opcional)</label>
                  <input id="adv-cnpj" className="input" value={form.cnpj} onChange={(e) => setForm({ ...form, cnpj: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="label" htmlFor="adv-status">Status</label>
                <select id="adv-status" className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as 'active' | 'inactive' })}>
                  <option value="active">Ativo</option>
                  <option value="inactive">Inativo</option>
                </select>
              </div>
              <div>
                <label className="label" htmlFor="adv-notes">Observações</label>
                <textarea id="adv-notes" className="input min-h-20 resize-y" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </div>
            </div>

            {error && <p className="mt-3 rounded-md bg-red-50 p-2 text-sm text-red-700">{error}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setModal(null)} className="btn-secondary">Cancelar</button>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? 'Salvando…' : 'Salvar'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
