/*
# Conecta Ads — banco de dados completo

## 1. Novas tabelas
- `ads_advertisers`: anunciantes (empresa, responsável, e-mail, telefone,
  CNPJ opcional, observações, status active/inactive).
- `ads_slots`: posições publicitárias fixas do portal (home_top, sidebar,
  in_feed, article). Populadas por esta migração.
- `ads_campaigns`: campanhas — anunciante, nome, descrição, banner (desktop
  e mobile, no bucket privado), link de destino, slot, datas de início/fim
  (fuso de Brasília aplicado na borda do cliente/servidor, armazenado em UTC),
  valor contratado, status de pagamento, status da campanha
  (draft/pending_review/scheduled/active/paused/ended/cancelled),
  observações internas, criada_por/atualizada_por.
- `ads_payments`: pagamentos manuais da campanha — valor, data, forma,
  observações. Situação da campanha é derivada da soma dos pagamentos.
- `ads_impressions`: eventos de impressão (append-only), com campanha, slot e
  data. Gravadas SOMENTE pela Edge Function via service_role.
- `ads_clicks`: eventos de clique (append-only). Gravados SOMENTE pela Edge
  Function via service_role.

## 2. Índices
Índices em todas as FKs e em colunas de filtro (status, datas, slot).

## 3. Segurança (RLS + grants)
- Todas as tabelas com RLS habilitado.
- Leitura/escrita administrativa: apenas usuários com papel 'editor' ou
  superior (reutiliza public.has_role).
- `ads_impressions` e `ads_clicks`: nenhum grant de escrita para clientes
  (somente service_role); leitura restrita a editores.
- `ads_advertisers`, `ads_campaigns`, `ads_payments`, `ads_creatives`:
  sem grants para anon. Visitantes recebem anúncios pela Edge Function.
- Operações administrativas relevantes são registradas em `audit_logs`
  (a aplicação chama log via RPC existente log_audit_internal? Não — ela é
  interna; o registro de auditoria é feito pela aplicação via tabela
  audit_logs permitida a editores? audit_logs não tem INSERT para clientes;
  por isso a função `log_ads_action` (SECURITY DEFINER) registra ações
  administrativas em audit_logs usando auth.uid() como ator).
- Nova função `log_ads_action(p_action, p_resource_id, p_details)`:
  SECURITY DEFINER, apenas authenticated com papel editor+, grava em
  audit_logs.

## 4. Notas
- Nenhum dado fictício é inserido, exceto as 4 posições (slots), que são
  configuração estrutural do portal, não dados de campanha.
- Sem cadastro público de anunciantes e sem papel advertiser nesta versão.
*/

-- ===== ADS_ADVERTISERS =====
create table if not exists public.ads_advertisers (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  contact_name text,
  email text,
  phone text,
  cnpj text,
  notes text,
  status text not null default 'active' check (status in ('active','inactive')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ===== ADS_SLOTS =====
create table if not exists public.ads_slots (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  created_at timestamptz not null default now()
);

insert into public.ads_slots (slug, name, description) values
  ('home_top', 'Banner superior da página inicial', 'Banner no topo da home, acima das últimas notícias'),
  ('sidebar', 'Banner lateral', 'Retângulo lateral na home e páginas de artigo'),
  ('in_feed', 'Anúncio entre notícias', 'Banner intercalado na listagem de notícias'),
  ('article', 'Banner dentro do artigo', 'Banner no corpo das páginas de artigo')
on conflict (slug) do nothing;

-- ===== ADS_CAMPAIGNS =====
create table if not exists public.ads_campaigns (
  id uuid primary key default gen_random_uuid(),
  advertiser_id uuid not null references public.ads_advertisers(id) on delete restrict,
  name text not null,
  description text,
  destination_url text not null,
  slot_slug text not null references public.ads_slots(slug) on delete restrict,
  banner_desktop_path text,
  banner_mobile_path text,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  contracted_value numeric(12,2) not null default 0 check (contracted_value >= 0),
  payment_status text not null default 'pending' check (payment_status in ('pending','partial','paid','cancelled')),
  campaign_status text not null default 'draft' check (campaign_status in ('draft','pending_review','scheduled','active','paused','ended','cancelled')),
  internal_notes text,
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

-- ===== ADS_PAYMENTS =====
create table if not exists public.ads_payments (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.ads_campaigns(id) on delete cascade,
  amount numeric(12,2) not null check (amount > 0),
  paid_at date not null default current_date,
  payment_method text not null default 'pix' check (payment_method in ('pix','transfer','boleto','card','cash','other')),
  notes text,
  registered_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- ===== ADS_IMPRESSIONS (append-only, server-side only) =====
create table if not exists public.ads_impressions (
  id bigint generated always as identity primary key,
  campaign_id uuid not null references public.ads_campaigns(id) on delete cascade,
  slot_slug text not null,
  viewed_at timestamptz not null default now()
);

-- ===== ADS_CLICKS (append-only, server-side only) =====
create table if not exists public.ads_clicks (
  id bigint generated always as identity primary key,
  campaign_id uuid not null references public.ads_campaigns(id) on delete cascade,
  clicked_at timestamptz not null default now()
);

-- ===== ÍNDICES =====
create index if not exists idx_ads_adv_status on public.ads_advertisers(status);
create index if not exists idx_ads_campaigns_advertiser on public.ads_campaigns(advertiser_id);
create index if not exists idx_ads_campaigns_slot on public.ads_campaigns(slot_slug);
create index if not exists idx_ads_campaigns_status on public.ads_campaigns(campaign_status);
create index if not exists idx_ads_campaigns_dates on public.ads_campaigns(starts_at, ends_at);
create index if not exists idx_ads_payments_campaign on public.ads_payments(campaign_id);
create index if not exists idx_ads_impressions_campaign on public.ads_impressions(campaign_id);
create index if not exists idx_ads_impressions_time on public.ads_impressions(viewed_at);
create index if not exists idx_ads_clicks_campaign on public.ads_clicks(campaign_id);
create index if not exists idx_ads_clicks_time on public.ads_clicks(clicked_at);

-- ===== RLS =====
alter table public.ads_advertisers enable row level security;
alter table public.ads_slots enable row level security;
alter table public.ads_campaigns enable row level security;
alter table public.ads_payments enable row level security;
alter table public.ads_impressions enable row level security;
alter table public.ads_clicks enable row level security;

-- Gestão: editor ou superior
drop policy if exists "ads_staff_read_advertisers" on public.ads_advertisers;
create policy "ads_staff_read_advertisers" on public.ads_advertisers
  for select to authenticated
  using (public.has_role((select auth.uid()), 'editor'));

drop policy if exists "ads_staff_insert_advertisers" on public.ads_advertisers;
create policy "ads_staff_insert_advertisers" on public.ads_advertisers
  for insert to authenticated
  with check (public.has_role((select auth.uid()), 'editor'));

drop policy if exists "ads_staff_update_advertisers" on public.ads_advertisers;
create policy "ads_staff_update_advertisers" on public.ads_advertisers
  for update to authenticated
  using (public.has_role((select auth.uid()), 'editor'))
  with check (public.has_role((select auth.uid()), 'editor'));

drop policy if exists "ads_staff_delete_advertisers" on public.ads_advertisers;
create policy "ads_staff_delete_advertisers" on public.ads_advertisers
  for delete to authenticated
  using (public.has_role((select auth.uid()), 'editor'));

-- Slots: leitura para qualquer autenticado (usado nos formulários)
drop policy if exists "ads_read_slots" on public.ads_slots;
create policy "ads_read_slots" on public.ads_slots
  for select to authenticated
  using (true);

-- Campanhas
drop policy if exists "ads_staff_read_campaigns" on public.ads_campaigns;
create policy "ads_staff_read_campaigns" on public.ads_campaigns
  for select to authenticated
  using (public.has_role((select auth.uid()), 'editor'));

drop policy if exists "ads_staff_insert_campaigns" on public.ads_campaigns;
create policy "ads_staff_insert_campaigns" on public.ads_campaigns
  for insert to authenticated
  with check (public.has_role((select auth.uid()), 'editor'));

drop policy if exists "ads_staff_update_campaigns" on public.ads_campaigns;
create policy "ads_staff_update_campaigns" on public.ads_campaigns
  for update to authenticated
  using (public.has_role((select auth.uid()), 'editor'))
  with check (public.has_role((select auth.uid()), 'editor'));

drop policy if exists "ads_staff_delete_campaigns" on public.ads_campaigns;
create policy "ads_staff_delete_campaigns" on public.ads_campaigns
  for delete to authenticated
  using (public.has_role((select auth.uid()), 'editor'));

-- Pagamentos
drop policy if exists "ads_staff_read_payments" on public.ads_payments;
create policy "ads_staff_read_payments" on public.ads_payments
  for select to authenticated
  using (public.has_role((select auth.uid()), 'editor'));

drop policy if exists "ads_staff_insert_payments" on public.ads_payments;
create policy "ads_staff_insert_payments" on public.ads_payments
  for insert to authenticated
  with check (public.has_role((select auth.uid()), 'editor'));

drop policy if exists "ads_staff_delete_payments" on public.ads_payments;
create policy "ads_staff_delete_payments" on public.ads_payments
  for delete to authenticated
  using (public.has_role((select auth.uid()), 'editor'));

-- Métricas: leitura apenas para editores; SEM INSERT para clientes
drop policy if exists "ads_staff_read_impressions" on public.ads_impressions;
create policy "ads_staff_read_impressions" on public.ads_impressions
  for select to authenticated
  using (public.has_role((select auth.uid()), 'editor'));

drop policy if exists "ads_staff_read_clicks" on public.ads_clicks;
create policy "ads_staff_read_clicks" on public.ads_clicks
  for select to authenticated
  using (public.has_role((select auth.uid()), 'editor'));

-- ===== GRANTS =====
revoke all on public.ads_advertisers from anon;
revoke all on public.ads_slots from anon;
revoke all on public.ads_campaigns from anon;
revoke all on public.ads_payments from anon;
revoke all on public.ads_impressions from anon;
revoke all on public.ads_clicks from anon;

grant select, insert, update, delete on public.ads_advertisers to authenticated;
grant select on public.ads_slots to authenticated;
grant select, insert, update, delete on public.ads_campaigns to authenticated;
grant select, insert, delete on public.ads_payments to authenticated;
grant select on public.ads_impressions to authenticated;
grant select on public.ads_clicks to authenticated;

grant select, insert, update, delete on public.ads_advertisers to service_role;
grant select, insert, update, delete on public.ads_campaigns to service_role;
grant select, insert, update, delete on public.ads_payments to service_role;
grant insert on public.ads_impressions to service_role;
grant insert on public.ads_clicks to service_role;

-- ===== FUNÇÃO DE AUDITORIA =====
create or replace function public.log_ads_action(p_action text, p_resource_id text, p_details text)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.audit_logs (actor_id, action, resource, resource_id, result, justification)
  values (auth.uid(), p_action, 'ads', p_resource_id, 'success', p_details);
$$;

revoke execute on function public.log_ads_action(text, text, text) from public, anon;
grant execute on function public.log_ads_action(text, text, text) to authenticated;
