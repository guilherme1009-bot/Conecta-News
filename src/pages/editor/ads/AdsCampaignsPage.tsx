import { useEffect, useState, useCallback } from 'react';
import { Megaphone, Pencil, Plus, X, Image as ImageIcon, Loader2, Trash2, Wallet } from 'lucide-react';
import { supabase } from '@/services/supabase';
import type { AdAdvertiser, AdCampaign, AdPayment, AdsSlot, PaymentMethod, CampaignStatus } from './adsShared';
import {
  CAMPAIGN_STATUS_LABELS, PAYMENT_STATUS_LABELS, PAYMENT_METHOD_LABELS, SLOT_LABELS,
  formatBRL, brasiliaToUtc, utcToBrasilia, validateBanner, uploadBanner, deleteBanner,
  signedBannerUrl, logAdsAction, derivePaymentStatus,
} from './adsShared';
import { formatPtBrDate, formatPtBrDateTime } from '@/utils/format';

const EMPTY_FORM = {
  name: '', advertiser_id: '', description: '', destination_url: '', slots: ['home_top'] as string[],
  starts_at: '', ends_at: '', contracted_value: '', internal_notes: '',
  campaign_status: 'draft' as CampaignStatus,
};

const ACTIVE_LIKE: CampaignStatus[] = ['scheduled', 'active', 'paused'];

export function AdsCampaignsPage() {
  const [campaigns, setCampaigns] = useState<AdCampaign[]>([]);
  const [advertisers, setAdvertisers] = useState<AdAdvertiser[]>([]);
  const [slots, setSlots] = useState<AdsSlot[]>([]);
  const [payments, setPayments] = useState<AdPayment[]>([]);
  const [campaignSlots, setCampaignSlots] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<AdCampaign | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [bannerDesktop, setBannerDesktop] = useState<File | null>(null);
  const [bannerMobile, setBannerMobile] = useState<File | null>(null);
  const [previewDesktop, setPreviewDesktop] = useState<string | null>(null);
  const [previewMobile, setPreviewMobile] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [paymentsFor, setPaymentsFor] = useState<AdCampaign | null>(null);
  const [paymentForm, setPaymentForm] = useState({ amount: '', paid_at: new Date().toISOString().slice(0, 10), payment_method: 'pix' as PaymentMethod, notes: '' });
  const [paymentSaving, setPaymentSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const [c, a, s, p, cs] = await Promise.all([
      supabase.from('ads_campaigns').select('*, ads_advertisers(company_name)').order('created_at', { ascending: false }),
      supabase.from('ads_advertisers').select('*').eq('status', 'active').order('company_name'),
      supabase.from('ads_slots').select('*').order('slug'),
      supabase.from('ads_payments').select('*').order('paid_at', { ascending: false }),
      supabase.from('ads_campaign_slots').select('campaign_id, slot_slug'),
    ]);
    setCampaigns((c.data ?? []) as unknown as AdCampaign[]);
    setAdvertisers((a.data ?? []) as AdAdvertiser[]);
    setSlots((s.data ?? []) as AdsSlot[]);
    setPayments((p.data ?? []) as AdPayment[]);
    const slotMap: Record<string, string[]> = {};
    ((cs.data ?? []) as unknown as Array<{ campaign_id: string; slot_slug: string }>).forEach((r) => {
      (slotMap[r.campaign_id] ??= []).push(r.slot_slug);
    });
    setCampaignSlots(slotMap);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const paidTotal = (campaignId: string) =>
    payments.filter((p) => p.campaign_id === campaignId).reduce((s, p) => s + Number(p.amount), 0);

  const openNew = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM });
    setBannerDesktop(null); setBannerMobile(null);
    setPreviewDesktop(null); setPreviewMobile(null);
    setEditorOpen(true);
  };

  const openEdit = async (c: AdCampaign) => {
    setEditing(c);
    setForm({
      name: c.name,
      advertiser_id: c.advertiser_id,
      description: c.description ?? '',
      destination_url: c.destination_url,
      slots: campaignSlots[c.id]?.length ? campaignSlots[c.id] : [c.slot_slug],
      starts_at: utcToBrasilia(c.starts_at),
      ends_at: utcToBrasilia(c.ends_at),
      contracted_value: String(c.contracted_value),
      internal_notes: c.internal_notes ?? '',
      campaign_status: c.campaign_status,
    });
    setBannerDesktop(null); setBannerMobile(null);
    setPreviewDesktop(await signedBannerUrl(c.banner_desktop_path));
    setPreviewMobile(await signedBannerUrl(c.banner_mobile_path));
    setEditorOpen(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) { setError('Informe o nome da campanha.'); return; }
    if (!form.advertiser_id) { setError('Selecione o anunciante.'); return; }
    if (!/^https?:\/\/.+/i.test(form.destination_url.trim())) { setError('Informe um link de destino válido (começando com http:// ou https://).'); return; }
    if (!form.starts_at || !form.ends_at) { setError('Informe as datas de início e encerramento.'); return; }
    if (brasiliaToUtc(form.ends_at) <= brasiliaToUtc(form.starts_at)) { setError('A data de encerramento deve ser após a de início.'); return; }
    if (form.slots.length === 0) { setError('Selecione pelo menos uma posição publicitária.'); return; }
    if (form.slots.some((sl) => !slots.some((s) => s.slug === sl))) { setError('Posição publicitária inválida.'); return; }

    const value = parseFloat(form.contracted_value.replace(',', '.'));
    if (isNaN(value) || value < 0) { setError('Informe um valor contratado válido.'); return; }

    setSaving(true);
    try {
      const base = {
        name: form.name.trim(),
        advertiser_id: form.advertiser_id,
        description: form.description.trim() || null,
        destination_url: form.destination_url.trim(),
        slot_slug: form.slots[0],
        starts_at: brasiliaToUtc(form.starts_at),
        ends_at: brasiliaToUtc(form.ends_at),
        contracted_value: value,
        campaign_status: form.campaign_status,
        internal_notes: form.internal_notes.trim() || null,
        updated_by: (await supabase.auth.getUser()).data.user?.id,
        updated_at: new Date().toISOString(),
      };

      let campaignId: string;
      if (editing) {
        const { error: err } = await supabase.from('ads_campaigns').update(base).eq('id', editing.id);
        if (err) throw err;
        campaignId = editing.id;
        await logAdsAction('ads_campaign_update', campaignId, form.name.trim());
      } else {
        const { data, error: err } = await supabase
          .from('ads_campaigns')
          .insert({ ...base, created_by: base.updated_by })
          .select('id')
          .single();
        if (err) throw err;
        campaignId = (data as { id: string }).id;
        await logAdsAction('ads_campaign_create', campaignId, form.name.trim());
      }

      const { error: slotsErr } = await supabase
        .from('ads_campaign_slots')
        .delete()
        .eq('campaign_id', campaignId);
      if (slotsErr) throw slotsErr;
      const { error: slotsInsErr } = await supabase
        .from('ads_campaign_slots')
        .insert(form.slots.map((sl) => ({ campaign_id: campaignId, slot_slug: sl })));
      if (slotsInsErr) throw slotsInsErr;

      for (const [file, current, variant, setter] of [
        [bannerDesktop, editing?.banner_desktop_path ?? null, 'desktop', setPreviewDesktop],
        [bannerMobile, editing?.banner_mobile_path ?? null, 'mobile', setPreviewMobile],
      ] as const) {
        if (file) {
          const err = validateBanner(file);
          if (err) throw new Error(err);
          const path = await uploadBanner(file, campaignId, variant);
          await deleteBanner(current);
          await supabase
            .from('ads_campaigns')
            .update(variant === 'desktop' ? { banner_desktop_path: path } : { banner_mobile_path: path })
            .eq('id', campaignId);
          setter(null);
        }
      }

      setMsg(editing ? 'Campanha atualizada.' : 'Campanha criada.');
      setEditorOpen(null as unknown as boolean);
      setEditing(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao salvar campanha.');
    } finally {
      setSaving(false);
    }
  };

  const setStatus = async (c: AdCampaign, next: CampaignStatus) => {
    setError('');
    const { error: err } = await supabase
      .from('ads_campaigns')
      .update({ campaign_status: next, updated_at: new Date().toISOString() })
      .eq('id', c.id);
    if (err) { setError(err.message); return; }
    await logAdsAction(`ads_campaign_${next}`, c.id, c.name);
    setMsg(`Campanha "${c.name}": ${CAMPAIGN_STATUS_LABELS[next]}.`);
    await load();
  };

  const registerPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentsFor) return;
    setError('');
    const amount = parseFloat(paymentForm.amount.replace(',', '.'));
    if (isNaN(amount) || amount <= 0) { setError('Informe um valor válido.'); return; }
    setPaymentSaving(true);
    try {
      const { error: err } = await supabase.from('ads_payments').insert({
        campaign_id: paymentsFor.id,
        amount,
        paid_at: paymentForm.paid_at,
        payment_method: paymentForm.payment_method,
        notes: paymentForm.notes.trim() || null,
        registered_by: (await supabase.auth.getUser()).data.user?.id,
      });
      if (err) throw err;
      const total = paidTotal(paymentsFor.id) + amount;
      const contracted = Number(paymentsFor.contracted_value);
      const nextStatus: PaymentStatusLike = derivePaymentStatus(contracted, total);
      await supabase.from('ads_campaigns').update({ payment_status: nextStatus, updated_at: new Date().toISOString() }).eq('id', paymentsFor.id);
      await logAdsAction('ads_payment_register', paymentsFor.id, formatBRL(amount));
      setMsg('Pagamento registrado.');
      setPaymentsFor(null);
      setPaymentForm({ amount: '', paid_at: new Date().toISOString().slice(0, 10), payment_method: 'pix', notes: '' });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao registrar pagamento.');
    } finally {
      setPaymentSaving(false);
    }
  };

  const removePayment = async (p: AdPayment) => {
    if (!paymentsFor) return;
    const { error: err } = await supabase.from('ads_payments').delete().eq('id', p.id);
    if (err) { setError(err.message); return; }
    const total = paidTotal(paymentsFor.id) - Number(p.amount);
    await supabase.from('ads_campaigns').update({ payment_status: derivePaymentStatus(Number(paymentsFor.contracted_value), total), updated_at: new Date().toISOString() }).eq('id', paymentsFor.id);
    await logAdsAction('ads_payment_remove', p.campaign_id, formatBRL(p.amount));
    await load();
  };

  const filtered = statusFilter === 'all' ? campaigns : campaigns.filter((c) => c.campaign_status === statusFilter);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-ink">Campanhas</h1>
          <p className="mt-1 text-sm text-ink-500">Criação, edição, pausa e cancelamento de campanhas.</p>
        </div>
        <button onClick={openNew} className="btn-primary"><Plus size={16} /> Nova campanha</button>
      </div>

      {advertisers.length === 0 && !loading && (
        <p className="mt-4 rounded-md bg-amber-50 p-3 text-sm text-amber-700">Cadastre um anunciante antes de criar a primeira campanha.</p>
      )}
      {msg && <p className="mt-4 rounded-md bg-green-50 p-3 text-sm text-green-700">{msg}</p>}
      {error && <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={() => setStatusFilter('all')} className={`rounded-full px-3 py-1.5 text-sm font-medium ${statusFilter === 'all' ? 'bg-brand text-white' : 'bg-ink-50 text-ink-700 hover:bg-ink-100'}`}>Todas</button>
        {(['active', 'scheduled', 'pending_review', 'draft', 'paused', 'ended', 'cancelled'] as CampaignStatus[]).map((s) => (
          <button key={s} onClick={() => setStatusFilter(s)} className={`rounded-full px-3 py-1.5 text-sm font-medium ${statusFilter === s ? 'bg-brand text-white' : 'bg-ink-50 text-ink-700 hover:bg-ink-100'}`}>
            {CAMPAIGN_STATUS_LABELS[s]}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="py-10 text-sm text-ink-400">Carregando…</p>
      ) : filtered.length === 0 ? (
        <div className="mt-6 card p-10 text-center">
          <Megaphone size={32} className="mx-auto text-ink-200" />
          <p className="mt-3 text-ink-500">Nenhuma campanha neste filtro.</p>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {filtered.map((c) => (
            <div key={c.id} className="card p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className="font-medium text-ink">{c.name}</p>
                  <p className="text-xs text-ink-400">
                    {c.ads_advertisers?.company_name ?? '—'} · {(campaignSlots[c.id]?.length ? campaignSlots[c.id] : [c.slot_slug]).map((sl) => SLOT_LABELS[sl] ?? sl).join(', ')}
                  </p>
                  <p className="mt-1 text-xs text-ink-500">
                    Período: {formatPtBrDate(c.starts_at)} a {formatPtBrDate(c.ends_at)} · Valor: {formatBRL(c.contracted_value)}
                  </p>
                  <p className="mt-1 text-xs">
                    <span className="badge-brand">{CAMPAIGN_STATUS_LABELS[c.campaign_status]}</span>{' '}
                    <span className="badge-brand">{PAYMENT_STATUS_LABELS[c.payment_status]}</span>
                    <span className="ml-2 text-ink-400">recebido: {formatBRL(paidTotal(c.id))}</span>
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => openEdit(c)} className="btn-secondary text-sm"><Pencil size={14} /> Editar</button>
                  <button onClick={() => { setPaymentsFor(c); setPaymentForm({ amount: '', paid_at: new Date().toISOString().slice(0, 10), payment_method: 'pix', notes: '' }); }} className="btn-secondary text-sm"><Wallet size={14} /> Pagamentos</button>
                  {c.campaign_status === 'active' && (
                    <button onClick={() => setStatus(c, 'paused')} className="btn-ghost text-sm text-ink-500">Pausar</button>
                  )}
                  {(c.campaign_status === 'paused' || c.campaign_status === 'draft' || c.campaign_status === 'pending_review') && (
                    <button onClick={() => setStatus(c, 'active')} className="btn-ghost text-sm text-green-700">Ativar</button>
                  )}
                  {(c.campaign_status === 'active' || c.campaign_status === 'paused' || c.campaign_status === 'scheduled') && (
                    <button onClick={() => setStatus(c, 'cancelled')} className="btn-ghost text-sm text-red-600">Cancelar</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4" onClick={() => setEditorOpen(false)}>
          <form onSubmit={save} className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-extrabold text-ink">{editing ? 'Editar campanha' : 'Nova campanha'}</h2>
              <button type="button" onClick={() => setEditorOpen(false)} className="rounded-md p-1.5 text-ink-400 hover:bg-ink-50"><X size={18} /></button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="label" htmlFor="camp-name">Nome da campanha *</label>
                <input id="camp-name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="camp-adv">Anunciante *</label>
                  <select id="camp-adv" className="input" value={form.advertiser_id} onChange={(e) => setForm({ ...form, advertiser_id: e.target.value })} required>
                    <option value="">Selecione…</option>
                    {advertisers.map((a) => <option key={a.id} value={a.id}>{a.company_name}</option>)}
                    {editing && !advertisers.some((a) => a.id === editing.advertiser_id) && editing.ads_advertisers && (
                      <option value={editing.advertiser_id}>{editing.ads_advertisers.company_name}</option>
                    )}
                  </select>
                </div>
                <div>
                  <span className="label">Posições publicitárias * (marque uma ou mais)</span>
                  <div className="grid gap-2 rounded-lg border border-ink-100 p-3 sm:grid-cols-2">
                    {slots.map((s) => (
                      <label key={s.slug} className="flex items-center gap-2 text-sm text-ink-700">
                        <input
                          type="checkbox"
                          className="h-4 w-4 accent-brand"
                          checked={form.slots.includes(s.slug)}
                          onChange={(e) => {
                            const next = e.target.checked
                              ? [...form.slots, s.slug]
                              : form.slots.filter((sl) => sl !== s.slug);
                            setForm({ ...form, slots: next });
                          }}
                        />
                        {SLOT_LABELS[s.slug] ?? s.name}
                      </label>
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-ink-400">A campanha será veiculada em todas as posições marcadas durante o período.</p>
                </div>
              </div>
              <div>
                <label className="label" htmlFor="camp-url">Link de destino *</label>
                <input id="camp-url" type="url" className="input" placeholder="https://" value={form.destination_url} onChange={(e) => setForm({ ...form, destination_url: e.target.value })} required />
              </div>
              <div>
                <label className="label" htmlFor="camp-desc">Descrição</label>
                <textarea id="camp-desc" className="input min-h-20 resize-y" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="camp-start">Início (horário de Brasília) *</label>
                  <input id="camp-start" type="datetime-local" className="input" value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} required />
                </div>
                <div>
                  <label className="label" htmlFor="camp-end">Encerramento (horário de Brasília) *</label>
                  <input id="camp-end" type="datetime-local" className="input" value={form.ends_at} onChange={(e) => setForm({ ...form, ends_at: e.target.value })} required />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="camp-value">Valor contratado (R$) *</label>
                  <input id="camp-value" className="input" inputMode="decimal" value={form.contracted_value} onChange={(e) => setForm({ ...form, contracted_value: e.target.value })} required />
                </div>
                <div>
                  <label className="label" htmlFor="camp-status">Status da campanha</label>
                  <select id="camp-status" className="input" value={form.campaign_status} onChange={(e) => setForm({ ...form, campaign_status: e.target.value as CampaignStatus })}>
                    {(['draft', 'pending_review', 'scheduled', 'active', 'paused', 'ended', 'cancelled'] as CampaignStatus[]).map((s) => (
                      <option key={s} value={s}>{CAMPAIGN_STATUS_LABELS[s]}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <BannerField
                  label="Banner desktop"
                  file={bannerDesktop} onFile={(f) => { setBannerDesktop(f); setPreviewDesktop(f ? URL.createObjectURL(f) : null); }}
                  previewUrl={previewDesktop}
                />
                <BannerField
                  label="Banner mobile (opcional)"
                  file={bannerMobile} onFile={(f) => { setBannerMobile(f); setPreviewMobile(f ? URL.createObjectURL(f) : null); }}
                  previewUrl={previewMobile}
                />
              </div>

              <div>
                <label className="label" htmlFor="camp-notes">Observações internas</label>
                <textarea id="camp-notes" className="input min-h-16 resize-y" value={form.internal_notes} onChange={(e) => setForm({ ...form, internal_notes: e.target.value })} />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setEditorOpen(false)} className="btn-secondary">Cancelar</button>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? <><Loader2 size={14} className="animate-spin" /> Salvando…</> : 'Salvar'}
              </button>
            </div>
          </form>
        </div>
      )}

      {paymentsFor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4" onClick={() => setPaymentsFor(null)}>
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-extrabold text-ink">Pagamentos — {paymentsFor.name}</h2>
              <button onClick={() => setPaymentsFor(null)} className="rounded-md p-1.5 text-ink-400 hover:bg-ink-50"><X size={18} /></button>
            </div>
            <p className="mt-1 text-sm text-ink-500">
              Contratado: {formatBRL(paymentsFor.contracted_value)} · Recebido: {formatBRL(paidTotal(paymentsFor.id))} ·
              Restante: {formatBRL(Math.max(0, Number(paymentsFor.contracted_value) - paidTotal(paymentsFor.id)))}
            </p>

            <div className="mt-4 space-y-2">
              {payments.filter((p) => p.campaign_id === paymentsFor.id).length === 0 ? (
                <p className="text-sm text-ink-400">Nenhum pagamento registrado.</p>
              ) : (
                payments.filter((p) => p.campaign_id === paymentsFor.id).map((p) => (
                  <div key={p.id} className="flex items-center justify-between rounded-md border border-ink-100 p-3">
                    <div>
                      <p className="text-sm font-medium text-ink">{formatBRL(p.amount)} · {PAYMENT_METHOD_LABELS[p.payment_method]}</p>
                      <p className="text-xs text-ink-400">{formatPtBrDate(p.paid_at)}{p.notes ? ` · ${p.notes}` : ''}</p>
                    </div>
                    <button onClick={() => removePayment(p)} className="btn-ghost text-red-600" aria-label="Remover pagamento"><Trash2 size={15} /></button>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={registerPayment} className="mt-4 space-y-3 border-t border-ink-100 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Registrar pagamento</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="pay-amount">Valor (R$)</label>
                  <input id="pay-amount" className="input" inputMode="decimal" value={paymentForm.amount} onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })} required />
                </div>
                <div>
                  <label className="label" htmlFor="pay-date">Data do pagamento</label>
                  <input id="pay-date" type="date" className="input" value={paymentForm.paid_at} onChange={(e) => setPaymentForm({ ...paymentForm, paid_at: e.target.value })} required />
                </div>
              </div>
              <div>
                <label className="label" htmlFor="pay-method">Forma de pagamento</label>
                <select id="pay-method" className="input" value={paymentForm.payment_method} onChange={(e) => setPaymentForm({ ...paymentForm, payment_method: e.target.value as PaymentMethod })}>
                  {(Object.entries(PAYMENT_METHOD_LABELS) as Array<[PaymentMethod, string]>).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="pay-notes">Observações</label>
                <input id="pay-notes" className="input" value={paymentForm.notes} onChange={(e) => setPaymentForm({ ...paymentForm, notes: e.target.value })} />
              </div>
              <button type="submit" disabled={paymentSaving} className="btn-primary w-full">
                {paymentSaving ? 'Registrando…' : 'Registrar pagamento'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

type PaymentStatusLike = ReturnType<typeof derivePaymentStatus>;

function BannerField({ label, file, onFile, previewUrl }: {
  label: string;
  file: File | null;
  onFile: (f: File | null) => void;
  previewUrl: string | null;
}) {
  const [err, setErr] = useState('');
  return (
    <div>
      <label className="label">{label}</label>
      <div className="rounded-lg border border-dashed border-ink-200 p-3">
        {previewUrl ? (
          <img src={previewUrl} alt={label} className="mx-auto max-h-28 rounded object-contain" />
        ) : (
          <div className="flex aspect-[16/6] items-center justify-center rounded bg-ink-50 text-ink-300">
            <ImageIcon size={24} />
          </div>
        )}
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="mt-2 block w-full text-xs text-ink-500 file:mr-2 file:rounded-md file:border-0 file:bg-brand file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
          onChange={(e) => {
            setErr('');
            const f = e.target.files?.[0] ?? null;
            if (f) {
              const v = validateBanner(f);
              if (v) { setErr(v); onFile(null); return; }
            }
            onFile(f);
          }}
        />
        {file && <p className="mt-1 text-xs text-ink-400">{file.name} — será substituída ao salvar.</p>}
        {err && <p className="mt-1 text-xs text-red-600">{err}</p>}
      </div>
    </div>
  );
}
