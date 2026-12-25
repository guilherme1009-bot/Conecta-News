/*
# Conecta Ads — múltiplas posições por campanha

## 1. Mudanças
- Nova tabela `ads_campaign_slots`: vínculo N:N entre campanhas e posições
  publicitárias. Permite que uma mesma campanha seja veiculada em 2 ou mais
  posições ao mesmo tempo (ex.: topo da home + banner lateral).
- Migração de dados: cada campanha existente recebe um vínculo com a posição
  que já possuía na coluna `slot_slug`.
- A coluna `ads_campaigns.slot_slug` é mantida (não pode ser removida sem
  risco de perda de dados) e passa a funcionar apenas como "posição principal"
  de referência; a fonte de verdade para veiculação passa a ser a nova tabela.

## 2. Novas colunas
- `ads_campaign_slots.campaign_id` (uuid, FK -> ads_campaigns, cascade)
- `ads_campaign_slots.slot_slug` (text, FK -> ads_slots, cascade)
- Chave primária composta (campaign_id, slot_slug) — impede vínculo duplicado.

## 3. Segurança (RLS + grants)
- RLS habilitado. Mesma regra das demais tabelas de anúncios: editor ou
  superior lê/escreve; anon não tem acesso (a veiculação pública acontece
  apenas pela Edge Function com service_role).

## 4. Notas
- Migração idempotente: reexecutar não duplica vínculos (on conflict do nothing).
*/

create table if not exists public.ads_campaign_slots (
  campaign_id uuid not null references public.ads_campaigns(id) on delete cascade,
  slot_slug text not null references public.ads_slots(slug) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (campaign_id, slot_slug)
);

-- Vínculo inicial: cada campanha existente aponta para a posição que já tinha.
insert into public.ads_campaign_slots (campaign_id, slot_slug)
  select c.id, c.slot_slug from public.ads_campaigns c
  on conflict (campaign_id, slot_slug) do nothing;

create index if not exists idx_ads_campaign_slots_slot on public.ads_campaign_slots(slot_slug);

alter table public.ads_campaign_slots enable row level security;

drop policy if exists "ads_staff_read_campaign_slots" on public.ads_campaign_slots;
create policy "ads_staff_read_campaign_slots" on public.ads_campaign_slots
  for select to authenticated
  using (public.has_role((select auth.uid()), 'editor'));

drop policy if exists "ads_staff_insert_campaign_slots" on public.ads_campaign_slots;
create policy "ads_staff_insert_campaign_slots" on public.ads_campaign_slots
  for insert to authenticated
  with check (public.has_role((select auth.uid()), 'editor'));

drop policy if exists "ads_staff_delete_campaign_slots" on public.ads_campaign_slots;
create policy "ads_staff_delete_campaign_slots" on public.ads_campaign_slots
  for delete to authenticated
  using (public.has_role((select auth.uid()), 'editor'));

revoke all on public.ads_campaign_slots from anon;
grant select, insert, delete on public.ads_campaign_slots to authenticated;
grant select, insert, delete, update on public.ads_campaign_slots to service_role;
