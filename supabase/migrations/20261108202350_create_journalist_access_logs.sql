/*
# Tabela de logs de acesso dos jornalistas

## Objetivo
Permitir que administradores monitorem quantas vezes cada jornalista entra
e sai da área do jornalista, para acompanhamento de atividade.

## Nova tabela
- `journalist_access_logs`
  - `id` (uuid, pk)
  - `user_id` (uuid, fk -> profiles)
  - `action` (text: 'login' ou 'logout')
  - `user_agent` (text, opcional — navegador usado)
  - `ip_hint` (text, opcional — apenas para registro técnico)
  - `created_at` (timestamptz, padrão now())

## Segurança
- RLS habilitada
- `authenticated` pode apenas INSERIR (registrar próprio acesso)
- Apenas `editor`+ pode LER (ver logs de todos)
- `admin` é quem usa a aba de monitoramento, mas `editor` também pode ver
- Nenhum usuário pode ALTERAR ou DELETAR logs (imutáveis para auditoria)
*/

create table if not exists public.journalist_access_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  action text not null check (action in ('login','logout')),
  user_agent text,
  created_at timestamptz not null default now()
);

create index if not exists jal_user_idx on public.journalist_access_logs (user_id, created_at desc);
create index if not exists jal_created_idx on public.journalist_access_logs (created_at desc);

alter table public.journalist_access_logs enable row level security;

-- Qualquer autenticado pode registrar seu próprio login/logout
grant insert on public.journalist_access_logs to authenticated;

-- Apenas editores+ podem ler os logs de acesso
grant select on public.journalist_access_logs to authenticated;

drop policy if exists "auth_log_own_access" on public.journalist_access_logs;
create policy "auth_log_own_access" on public.journalist_access_logs
  for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists "staff_read_access_logs" on public.journalist_access_logs;
create policy "staff_read_access_logs" on public.journalist_access_logs
  for select to authenticated
  using (public.has_role(auth.uid(), 'editor'));
