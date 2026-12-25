import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Megaphone, Eye, MousePointerClick, Wallet, AlertTriangle, CalendarClock, CheckCircle2, Loader2 } from 'lucide-react';
import { supabase } from '@/services/supabase';
import type { AdCampaign, AdAdvertiser } from './adsShared';
import { CAMPAIGN_STATUS_LABELS, SLOT_LABELS, formatBRL, utcToBrasilia } from './adsShared';
import { formatPtBrDateTime } from '@/utils/format';

interface DashboardData {
  advertisers: number;
  active: number;
  scheduled: number;
  ended: number;
  pending: number;
  impressions: number;
  clicks: number;
  contracted: number;
  received: number;
  recent: AdCampaign[];
  endingSoon: AdCampaign[];
}

export function AdsDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const [{ count: advertisers }, { data: campaigns }, { count: impressions }, { count: clicks }, { data: payments }] =
          await Promise.all([
            supabase.from('ads_advertisers').select('*', { count: 'exact', head: true }),
            supabase
              .from('ads_campaigns')
              .select('*, ads_advertisers(company_name)')
              .order('updated_at', { ascending: false })
              .limit(200),
            supabase.from('ads_impressions').select('*', { count: 'exact', head: true }),
            supabase.from('ads_clicks').select('*', { count: 'exact', head: true }),
            supabase.from('ads_payments').select('campaign_id, amount'),
          ]);

        const list = (campaigns ?? []) as unknown as AdCampaign[];
        const now = new Date();
        const paidByCampaign = new Map<string, number>();
        ((payments ?? []) as unknown as Array<{ campaign_id: string; amount: number }>).forEach((p) => {
          paidByCampaign.set(p.campaign_id, (paidByCampaign.get(p.campaign_id) ?? 0) + Number(p.amount));
        });

        const contracted = list
          .filter((c) => c.campaign_status !== 'cancelled')
          .reduce((sum, c) => sum + Number(c.contracted_value), 0);
        const received = list.reduce((sum, c) => sum + (paidByCampaign.get(c.id) ?? 0), 0);

        const byStatus = (s: string) => list.filter((c) => c.campaign_status === s).length;

        const endingSoon = list
          .filter((c) => {
            if (c.campaign_status !== 'active' && c.campaign_status !== 'scheduled') return false;
            const days = (new Date(c.ends_at).getTime() - now.getTime()) / 86400000;
            return days <= 7 && days >= 0;
          })
          .sort((a, b) => new Date(a.ends_at).getTime() - new Date(b.ends_at).getTime())
          .slice(0, 5);

        setData({
          advertisers: advertisers ?? 0,
          active: byStatus('active'),
          scheduled: byStatus('scheduled'),
          ended: byStatus('ended'),
          pending: byStatus('pending_review') + byStatus('draft'),
          impressions: impressions ?? 0,
          clicks: clicks ?? 0,
          contracted,
          received,
          recent: list.slice(0, 8),
          endingSoon,
        });
      } catch {
        setError('Não foi possível carregar os dados do Conecta Ads.');
      }
    })();
  }, []);

  if (error) {
    return <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>;
  }
  if (!data) {
    return <p className="py-10 text-sm text-ink-400">Carregando painel…</p>;
  }

  const pendingValue = Math.max(0, data.contracted - data.received);
  const ctr = data.impressions > 0 ? ((data.clicks / data.impressions) * 100).toFixed(2) : '0,00';

  const stats = [
    { label: 'Anunciantes', value: data.advertisers, icon: Building2 },
    { label: 'Campanhas ativas', value: data.active, icon: Megaphone },
    { label: 'Agendadas', value: data.scheduled, icon: CalendarClock },
    { label: 'Encerradas', value: data.ended, icon: CheckCircle2 },
    { label: 'Pendentes', value: data.pending, icon: AlertTriangle },
    { label: 'Impressões', value: data.impressions.toLocaleString('pt-BR'), icon: Eye },
    { label: 'Cliques', value: data.clicks.toLocaleString('pt-BR'), icon: MousePointerClick },
    { label: 'CTR', value: `${ctr}%`, icon: MousePointerClick },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-ink">Conecta Ads</h1>
          <p className="mt-1 text-sm text-ink-500">Gestão de anunciantes, campanhas e resultados.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/redacao/ads/anunciantes" className="btn-secondary">Anunciantes</Link>
          <Link to="/redacao/ads/campanhas" className="btn-primary">Campanhas</Link>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card p-4">
            <s.icon size={18} className="text-brand" />
            <p className="mt-2 font-display text-xl font-extrabold text-ink">{s.value}</p>
            <p className="text-xs text-ink-400">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="card p-4">
          <div className="flex items-center gap-2 text-ink-400"><Wallet size={16} /> Receita contratada</div>
          <p className="mt-1 font-display text-lg font-extrabold text-ink">{formatBRL(data.contracted)}</p>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-2 text-ink-400"><CheckCircle2 size={16} /> Receita recebida</div>
          <p className="mt-1 font-display text-lg font-extrabold text-green-700">{formatBRL(data.received)}</p>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-2 text-ink-400"><Wallet size={16} /> Pendente de recebimento</div>
          <p className="mt-1 font-display text-lg font-extrabold text-amber-600">{formatBRL(pendingValue)}</p>
        </div>
      </div>

      {data.endingSoon.length > 0 && (
        <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <h2 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wide text-amber-700">
            <AlertTriangle size={16} /> Encerram em até 7 dias
          </h2>
          <ul className="mt-2 space-y-1.5">
            {data.endingSoon.map((c) => (
              <li key={c.id} className="text-sm text-amber-800">
                <strong>{c.name}</strong> — {SLOT_LABELS[c.slot_slug] ?? c.slot_slug}, termina em {utcToBrasilia(c.ends_at).replace('T', ' às ')}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 card">
        <div className="flex items-center justify-between p-4 pb-0">
          <h2 className="section-title">Campanhas recentes</h2>
          <Link to="/redacao/ads/campanhas" className="text-sm font-semibold text-brand-600 hover:underline">Ver todas</Link>
        </div>
        {data.recent.length === 0 ? (
          <p className="p-6 text-center text-sm text-ink-400">Nenhuma campanha cadastrada ainda.</p>
        ) : (
          <div className="divide-y divide-ink-100 p-2">
            {data.recent.map((c) => (
              <div key={c.id} className="flex flex-col gap-1 p-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{c.name}</p>
                  <p className="text-xs text-ink-400">
                    {c.ads_advertisers?.company_name ?? '—'} · {SLOT_LABELS[c.slot_slug] ?? c.slot_slug} · {formatBRL(c.contracted_value)}
                  </p>
                </div>
                <div className="text-right">
                  <span className="badge-brand">{CAMPAIGN_STATUS_LABELS[c.campaign_status]}</span>
                  <p className="mt-1 text-xs text-ink-400">atualizada em {formatPtBrDateTime(c.updated_at)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
