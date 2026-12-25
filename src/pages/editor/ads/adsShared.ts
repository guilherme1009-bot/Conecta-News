import { supabase } from '@/services/supabase';

export type AdvertiserStatus = 'active' | 'inactive';
export type CampaignStatus = 'draft' | 'pending_review' | 'scheduled' | 'active' | 'paused' | 'ended' | 'cancelled';
export type PaymentStatus = 'pending' | 'partial' | 'paid' | 'cancelled';
export type PaymentMethod = 'pix' | 'transfer' | 'boleto' | 'card' | 'cash' | 'other';

export const CAMPAIGN_STATUS_LABELS: Record<CampaignStatus, string> = {
  draft: 'Rascunho',
  pending_review: 'Aguardando aprovação',
  scheduled: 'Agendada',
  active: 'Ativa',
  paused: 'Pausada',
  ended: 'Encerrada',
  cancelled: 'Cancelada',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: 'Pendente',
  partial: 'Parcial',
  paid: 'Pago',
  cancelled: 'Cancelado',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  pix: 'Pix',
  transfer: 'Transferência',
  boleto: 'Boleto',
  card: 'Cartão',
  cash: 'Dinheiro',
  other: 'Outro',
};

export const SLOT_LABELS: Record<string, string> = {
  home_top: 'Banner superior da home',
  sidebar: 'Banner lateral',
  in_feed: 'Entre notícias',
  article: 'Dentro do artigo',
};

export interface AdAdvertiser {
  id: string;
  company_name: string;
  contact_name: string | null;
  email: string | null;
  phone: string | null;
  cnpj: string | null;
  notes: string | null;
  status: AdvertiserStatus;
  created_at: string;
  updated_at: string;
}

export interface AdPayment {
  id: string;
  campaign_id: string;
  amount: number;
  paid_at: string;
  payment_method: PaymentMethod;
  notes: string | null;
  created_at: string;
}

export interface AdCampaign {
  id: string;
  advertiser_id: string;
  name: string;
  description: string | null;
  destination_url: string;
  slot_slug: string;
  banner_desktop_path: string | null;
  banner_mobile_path: string | null;
  starts_at: string;
  ends_at: string;
  contracted_value: number;
  payment_status: PaymentStatus;
  campaign_status: CampaignStatus;
  internal_notes: string | null;
  created_at: string;
  updated_at: string;
  ads_advertisers?: Pick<AdAdvertiser, 'company_name'> | null;
}

export interface AdsSlot {
  id: string;
  slug: string;
  name: string;
  description: string | null;
}

export const BANNER_MAX_BYTES = 10 * 1024 * 1024;
export const BANNER_ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

export function validateBanner(file: File): string | null {
  if (!BANNER_ALLOWED_TYPES.includes(file.type)) {
    return 'Formato inválido. Use PNG, JPG, WebP ou GIF.';
  }
  if (file.size > BANNER_MAX_BYTES) {
    return 'Imagem muito grande. Tamanho máximo: 10 MB.';
  }
  return null;
}

export async function uploadBanner(file: File, campaignKey: string, variant: 'desktop' | 'mobile'): Promise<string> {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? 'png';
  const path = `${campaignKey}/${variant}-${Date.now()}.${ext}`;
  const { error } = await supabase.storage
    .from('ads-creatives')
    .upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw error;
  return path;
}

export async function deleteBanner(path: string | null): Promise<void> {
  if (!path) return;
  await supabase.storage.from('ads-creatives').remove([path]);
}

export async function signedBannerUrl(path: string | null): Promise<string | null> {
  if (!path) return null;
  const { data } = await supabase.storage.from('ads-creatives').createSignedUrl(path, 60 * 60);
  return data?.signedUrl ?? null;
}

export async function logAdsAction(action: string, resourceId: string, details: string): Promise<void> {
  await supabase.rpc('log_ads_action', { p_action: action, p_resource_id: resourceId, p_details: details });
}

export function formatBRL(value: number | string | null | undefined): string {
  const n = typeof value === 'string' ? parseFloat(value) : (value ?? 0);
  return (isNaN(n) ? 0 : n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// Converte datetime-local (fuso de Brasília, UTC-3 sem horário de verão) para ISO UTC.
export function brasiliaToUtc(local: string): string {
  if (!local) return '';
  return new Date(`${local}:00-03:00`).toISOString();
}

// Converte ISO UTC para valor de input datetime-local em fuso de Brasília.
export function utcToBrasilia(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  const parts = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit',
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`;
}

export function derivePaymentStatus(contracted: number, paidTotal: number): PaymentStatus {
  if (contracted <= 0) return 'pending';
  if (paidTotal <= 0) return 'pending';
  if (paidTotal >= contracted) return 'paid';
  return 'partial';
}
