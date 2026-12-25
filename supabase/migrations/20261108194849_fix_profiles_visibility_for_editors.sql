/*
# Corrige visibilidade de perfis pendentes para editores

## Problema
A política `anon_read_approved_profiles` permitia que usuários autenticados
vissem apenas perfis com `approval_status = 'approved'` ou o próprio perfil.
Editores não conseguiam ver jornalistas recém-cadastrados (status `pending`),
portanto nenhum jornalista aparecia no painel de administração para aprovação.

## Solução
Divide a política SELECT em duas:
1. `anon_read_approved_profiles`: anônimos veem apenas perfis aprovados.
2. `auth_read_profiles_for_staff`: autenticados veem perfis aprovados, o próprio
   perfil, OU qualquer perfil se forem editor ou superior (para aprovação de cadastros).

## Dados
Nenhum dado existente é alterado ou removido — apenas a política de leitura muda.
*/

-- Remove a política antiga que bloqueava editores de ver perfis pendentes
drop policy if exists "anon_read_approved_profiles" on public.profiles;

-- Anônimos veem apenas perfis aprovados (páginas públicas de autores)
create policy "anon_read_approved_profiles" on public.profiles
  for select to anon
  using (approval_status = 'approved');

-- Autenticados veem: perfis aprovados, próprio perfil, ou todos os perfis se editor+
create policy "auth_read_profiles" on public.profiles
  for select to authenticated
  using (
    approval_status = 'approved'
    or auth.uid() = id
    or public.has_role(auth.uid(), 'editor')
  );
