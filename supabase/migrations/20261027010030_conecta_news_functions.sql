/*
# Conecta News — Funções privilegiadas (SECURITY DEFINER)

Funções RPC para ações que não podem ser feitas diretamente pelo cliente:
- set_article_status: transições de estado editorial (valida papel)
- publish_article: publica matéria (requer editor+)
- assign_role: altera papel de usuário (requer admin)
- approve_journalist: aprova/rejeita/suspende jornalista (requer editor+)
- log_audit: registra ação no audit_logs
- upsert_profile_on_signup: cria perfil + role ao registrar
*/

-- ===== UPSERT PROFILE ON SIGNUP =====
create or replace function public.upsert_profile_on_signup(p_public_name text, p_full_name text, p_bio text, p_specialties text[], p_links jsonb)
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

  select email into v_email from auth.users where id = v_uid;
  v_slug := lower(regexp_replace(p_public_name, '[^a-zA-Z0-9]+', '-', 'g'));
  v_slug := trim(both '-' from v_slug) || '-' || substr(v_uid::text, 1, 8);

  insert into public.profiles (id, email, public_name, full_name, bio, specialties, links, slug, approval_status)
  values (v_uid, v_email, p_public_name, p_full_name, p_bio, p_specialties, p_links, v_slug, 'pending')
  on conflict (id) do update
    set public_name = excluded.public_name,
        full_name = excluded.full_name,
        bio = excluded.bio,
        specialties = excluded.specialties,
        links = excluded.links,
        updated_at = now();

  insert into public.roles (user_id, role)
  values (v_uid, 'journalist')
  on conflict (user_id) do nothing;

  return v_uid;
end;
$$;

revoke execute on function public.upsert_profile_on_signup(text, text, text, text[], jsonb) from public, anon;
grant execute on function public.upsert_profile_on_signup(text, text, text, text[], jsonb) to authenticated;

-- ===== SET ARTICLE STATUS =====
create or replace function public.set_article_status(p_article_id uuid, p_status text, p_reason text default null)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_current text;
  v_author uuid;
  v_is_editor boolean;
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  select status, author_id into v_current, v_author
  from public.articles where id = p_article_id;

  if not found then
    raise exception 'Article not found';
  end if;

  select public.has_role(v_uid, 'editor') into v_is_editor;

  -- Jornalista só pode: draft -> in_review, in_review -> draft, changes_requested -> draft/in_review
  if v_uid = v_author and not v_is_editor then
    if not (
      (v_current = 'draft' and p_status = 'in_review')
      or (v_current = 'in_review' and p_status = 'draft')
      or (v_current = 'changes_requested' and p_status in ('draft','in_review'))
    ) then
      raise exception 'Invalid transition for journalist';
    end if;
  elsif not v_is_editor then
    raise exception 'Not authorized';
  end if;

  -- Editores podem fazer qualquer transição válida
  update public.articles
    set status = p_status,
        published_at = case when p_status = 'published' then coalesce(published_at, now()) else published_at end,
        updated_at = now()
    where id = p_article_id;

  insert into public.article_revisions (article_id, version, title, body, changed_by, reason)
  select p_article_id,
         coalesce((select max(version) from public.article_revisions where article_id = p_article_id), 0) + 1,
         title, body, v_uid, p_reason
  from public.articles where id = p_article_id;

  insert into public.notifications (user_id, type, title, body, link)
  values (v_author, 'status_change', 'Estado da matéria atualizado',
          'A matéria "' || (select title from public.articles where id = p_article_id) || '" mudou para: ' || p_status,
          '/jornalista/noticias');

  return true;
end;
$$;

revoke execute on function public.set_article_status(uuid, text, text) from public, anon;
grant execute on function public.set_article_status(uuid, text, text) to authenticated;

-- ===== PUBLISH ARTICLE =====
create or replace function public.publish_article(p_article_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;
  if not public.has_role(v_uid, 'editor') then
    raise exception 'Not authorized to publish';
  end if;

  update public.articles
    set status = 'published',
        published_at = coalesce(published_at, now()),
        scheduled_for = null,
        updated_at = now()
    where id = p_article_id;

  perform public.log_audit_internal(v_uid, 'publish_article', 'article', p_article_id::text, 'success', null);

  insert into public.notifications (user_id, type, title, body, link)
  select author_id, 'published', 'Matéria publicada',
         'Sua matéria "' || title || '" foi publicada.', '/jornalista/noticias'
  from public.articles where id = p_article_id;

  return true;
end;
$$;

revoke execute on function public.publish_article(uuid) from public, anon;
grant execute on function public.publish_article(uuid) to authenticated;

-- ===== UNPUBLISH ARTICLE =====
create or replace function public.unpublish_article(p_article_id uuid, p_reason text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;
  if not public.has_role(v_uid, 'editor') then
    raise exception 'Not authorized';
  end if;

  update public.articles set status = 'unpublished', updated_at = now() where id = p_article_id;

  perform public.log_audit_internal(v_uid, 'unpublish_article', 'article', p_article_id::text, 'success', p_reason);

  return true;
end;
$$;

revoke execute on function public.unpublish_article(uuid, text) from public, anon;
grant execute on function public.unpublish_article(uuid, text) to authenticated;

-- ===== ASSIGN ROLE =====
create or replace function public.assign_role(p_user_id uuid, p_role text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_count int;
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;
  if not public.has_role(v_uid, 'admin') then
    raise exception 'Not authorized to assign roles';
  end if;
  if p_role not in ('journalist','editor','chief_editor','admin') then
    raise exception 'Invalid role';
  end if;

  -- Proteção: não remover o último admin
  if p_role <> 'admin' then
    select count(*) into v_count from public.roles where role = 'admin';
    if v_count <= 1 then
      select role into v_count from public.roles where user_id = p_user_id;
      if found and v_count = 'admin' then
        raise exception 'Cannot remove the last admin';
      end if;
    end if;
  end if;

  -- Proteção: não auto-rebaixar
  if p_user_id = v_uid and p_role <> 'admin' then
    raise exception 'Cannot downgrade your own admin role';
  end if;

  insert into public.roles (user_id, role, assigned_by)
  values (p_user_id, p_role, v_uid)
  on conflict (user_id) do update
    set role = excluded.role, assigned_by = excluded.assigned_by, assigned_at = now();

  perform public.log_audit_internal(v_uid, 'assign_role', 'user', p_user_id::text, 'success', 'role=' || p_role);

  return true;
end;
$$;

revoke execute on function public.assign_role(uuid, text) from public, anon;
grant execute on function public.assign_role(uuid, text) to authenticated;

-- ===== APPROVE JOURNALIST =====
create or replace function public.approve_journalist(p_user_id uuid, p_status text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;
  if not public.has_role(v_uid, 'editor') then
    raise exception 'Not authorized';
  end if;
  if p_status not in ('approved','rejected','suspended','pending') then
    raise exception 'Invalid status';
  end if;

  update public.profiles set approval_status = p_status, updated_at = now() where id = p_user_id;

  insert into public.notifications (user_id, type, title, body, link)
  values (p_user_id, 'account_status', 'Atualização de cadastro',
          'Seu cadastro foi atualizado para: ' || p_status, '/jornalista/painel');

  perform public.log_audit_internal(v_uid, 'approve_journalist', 'profile', p_user_id::text, 'success', 'status=' || p_status);

  return true;
end;
$$;

revoke execute on function public.approve_journalist(uuid, text) from public, anon;
grant execute on function public.approve_journalist(uuid, text) to authenticated;

-- ===== LOG AUDIT INTERNAL =====
create or replace function public.log_audit_internal(p_actor uuid, p_action text, p_resource text, p_resource_id text, p_result text, p_justification text)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.audit_logs (actor_id, action, resource, resource_id, result, justification)
  values (p_actor, p_action, p_resource, p_resource_id, p_result, p_justification);
$$;

revoke execute on function public.log_audit_internal(uuid, text, text, text, text, text) from public, anon;
