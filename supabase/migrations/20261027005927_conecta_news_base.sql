/*
# Conecta News — Tabelas base

Cria perfis, papéis, editorias e mídia antes das funções auxiliares que as
referenciam.
*/

create extension if not exists "pgcrypto";

-- ===== PROFILES =====
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  public_name text not null,
  slug text unique,
  bio text,
  specialties text[],
  photo_url text,
  links jsonb default '[]'::jsonb,
  approval_status text not null default 'pending'
    check (approval_status in ('pending','approved','rejected','suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ===== ROLES =====
create table if not exists public.roles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  role text not null default 'journalist'
    check (role in ('journalist','editor','chief_editor','admin')),
  assigned_by uuid references public.profiles(id),
  assigned_at timestamptz not null default now()
);

-- ===== CATEGORIES =====
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text,
  is_active boolean not null default true,
  display_order int not null default 0,
  image_url text,
  seo jsonb default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ===== MEDIA ASSETS =====
create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  file_url text not null,
  file_type text not null,
  file_size bigint,
  width int,
  height int,
  alt_text text,
  caption text,
  credit text,
  source text,
  uploaded_by uuid not null references public.profiles(id) on delete set null,
  is_public boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists media_uploaded_by_idx on public.media_assets (uploaded_by);

-- ===== HELPER FUNCTIONS =====
create or replace function public.has_role(user_uuid uuid, required text)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.roles
    where user_id = user_uuid
    and (
      (required = 'journalist' and role in ('journalist','editor','chief_editor','admin'))
      or (required = 'editor' and role in ('editor','chief_editor','admin'))
      or (required = 'chief_editor' and role in ('chief_editor','admin'))
      or (required = 'admin' and role = 'admin')
    )
  );
$$;

create or replace function public.profile_approved(user_uuid uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = user_uuid and approval_status = 'approved'
  );
$$;

create or replace function public.get_role(user_uuid uuid)
returns text
language sql
security definer
set search_path = public
stable
as $$
  select coalesce(
    (select role from public.roles where user_id = user_uuid),
    'journalist'
  );
$$;

-- ===== INITIAL CATEGORIES =====
insert into public.categories (name, slug, description, display_order) values
  ('Últimas', 'ultimas', 'Cobertura mais recente do portal', 0),
  ('Brasil', 'brasil', 'Notícias do Brasil', 1),
  ('Paraná', 'parana', 'Cobertura do Paraná', 2),
  ('Mundo', 'mundo', 'Notícias internacionais', 3),
  ('Política', 'politica', 'Cobertura política', 4),
  ('Economia', 'economia', 'Mercado e economia', 5),
  ('Tecnologia', 'tecnologia', 'Tecnologia e inovação', 6),
  ('Esportes', 'esportes', 'Esportes', 7),
  ('Cultura', 'cultura', 'Cultura e artes', 8),
  ('Educação', 'educacao', 'Educação', 9),
  ('Saúde', 'saude', 'Saúde e bem-estar', 10)
on conflict (slug) do nothing;
