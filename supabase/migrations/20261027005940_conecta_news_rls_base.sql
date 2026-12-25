/*
# Conecta News — RLS das tabelas base

Habilita RLS e cria políticas para profiles, roles, categories e media_assets.
*/

-- ===== PROFILES =====
alter table public.profiles enable row level security;

grant select on public.profiles to anon, authenticated;
grant update (full_name, public_name, slug, bio, specialties, photo_url, links)
  on public.profiles to authenticated;
grant delete on public.profiles to authenticated;

drop policy if exists "anon_read_approved_profiles" on public.profiles;
create policy "anon_read_approved_profiles" on public.profiles
  for select to anon, authenticated
  using (approval_status = 'approved' or auth.uid() = id);

drop policy if exists "user_update_own_profile" on public.profiles;
create policy "user_update_own_profile" on public.profiles
  for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "user_delete_own_account" on public.profiles;
create policy "user_delete_own_account" on public.profiles
  for delete to authenticated
  using (auth.uid() = id);

-- ===== ROLES =====
alter table public.roles enable row level security;

grant select on public.roles to authenticated;
grant insert on public.roles to authenticated;

drop policy if exists "user_read_own_role" on public.roles;
create policy "user_read_own_role" on public.roles
  for select to authenticated
  using (true);

drop policy if exists "user_seed_own_role" on public.roles;
create policy "user_seed_own_role" on public.roles
  for insert to authenticated
  with check (auth.uid() = user_id and role = 'journalist');

-- ===== CATEGORIES =====
alter table public.categories enable row level security;

grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;

drop policy if exists "anon_read_categories" on public.categories;
create policy "anon_read_categories" on public.categories
  for select to anon, authenticated using (true);

drop policy if exists "staff_manage_categories" on public.categories;
create policy "staff_manage_categories" on public.categories
  for insert to authenticated
  with check (public.has_role(auth.uid(), 'editor'));

drop policy if exists "staff_update_categories" on public.categories;
create policy "staff_update_categories" on public.categories
  for update to authenticated
  using (public.has_role(auth.uid(), 'editor'))
  with check (public.has_role(auth.uid(), 'editor'));

drop policy if exists "staff_delete_categories" on public.categories;
create policy "staff_delete_categories" on public.categories
  for delete to authenticated
  using (public.has_role(auth.uid(), 'editor'));

-- ===== MEDIA ASSETS =====
alter table public.media_assets enable row level security;

grant select, insert, update, delete on public.media_assets to authenticated;
grant select on public.media_assets to anon;

drop policy if exists "anon_read_media" on public.media_assets;
create policy "anon_read_media" on public.media_assets
  for select to anon using (is_public = true);

drop policy if exists "auth_read_media" on public.media_assets;
create policy "auth_read_media" on public.media_assets
  for select to authenticated using (true);

drop policy if exists "approved_upload_media" on public.media_assets;
create policy "approved_upload_media" on public.media_assets
  for insert to authenticated
  with check (uploaded_by = auth.uid() and public.profile_approved(auth.uid()));

drop policy if exists "owner_update_media" on public.media_assets;
create policy "owner_update_media" on public.media_assets
  for update to authenticated
  using (uploaded_by = auth.uid() or public.has_role(auth.uid(), 'editor'))
  with check (true);

drop policy if exists "owner_delete_media" on public.media_assets;
create policy "owner_delete_media" on public.media_assets
  for delete to authenticated
  using (uploaded_by = auth.uid() or public.has_role(auth.uid(), 'editor'));
