/*
# Garantir perfil para toda conta criada

## Problema
Contas podiam existir sem perfil (ex.: cadastro interrompido). Elas apareciam
no gerenciamento de usuários, mas não na central da redação, que lista perfis.

## Mudanças
1. Nova função `ensure_profile_for_user` (SECURITY DEFINER, executável apenas
   pelo próprio usuário autenticado): cria o perfil e o papel 'journalist'
   para a conta logada, caso ainda não existam. Idempotente.
2. Gatilho `on_auth_user_created`: toda nova conta criada em autenticação
   recebe automaticamente perfil e papel de jornalista pendente — nenhuma
   conta nasce mais sem perfil.

## Segurança
- A função só age sobre auth.uid() (a própria conta); sem vazamento de dados.
- EXECUTE revogado de public/anon; concedido a authenticated.
- search_path fixado.
*/

create or replace function public.ensure_profile_for_user()
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_email text;
  v_slug text;
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  if exists (select 1 from public.profiles where id = v_uid) then
    return v_uid;
  end if;

  select email into v_email from auth.users where id = v_uid;

  v_slug := 'jornalista-' || substr(v_uid::text, 1, 8);

  insert into public.profiles (id, email, public_name, slug, approval_status)
  values (v_uid, v_email, v_email, v_slug, 'pending')
  on conflict (id) do nothing;

  insert into public.roles (user_id, role)
  values (v_uid, 'journalist')
  on conflict (user_id) do nothing;

  return v_uid;
end;
$$;

revoke execute on function public.ensure_profile_for_user() from public, anon;
grant execute on function public.ensure_profile_for_user() to authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, public_name, slug, approval_status)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'public_name', split_part(new.email, '@', 1)),
    'jornalista-' || substr(new.id::text, 1, 8),
    'pending'
  )
  on conflict (id) do nothing;

  insert into public.roles (user_id, role)
  values (new.id, 'journalist')
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
