/*
# Conecta News — Matérias, revisões, tags e tabelas relacionadas

Cria articles, article_revisions, article_tags, article_media,
editorial_comments, pitches, notifications, contact_messages, audit_logs,
site_settings. Todas com RLS e políticas.
*/

-- ===== ARTICLES =====
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  subtitle text,
  excerpt text,
  body text not null default '',
  author_id uuid references public.profiles(id) on delete set null,
  category_id uuid references public.categories(id) on delete set null,
  status text not null default 'draft'
    check (status in ('draft','in_review','changes_requested','approved','scheduled','published','unpublished','rejected')),
  featured_image_url text,
  featured_image_alt text,
  featured_image_caption text,
  featured_image_credit text,
  seo jsonb default '{}'::jsonb,
  published_at timestamptz,
  scheduled_for timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists articles_status_idx on public.articles (status);
create index if not exists articles_published_at_idx on public.articles (published_at desc) where status = 'published';
create index if not exists articles_category_idx on public.articles (category_id);
create index if not exists articles_author_idx on public.articles (author_id);
create index if not exists articles_slug_idx on public.articles (slug);

alter table public.articles enable row level security;

grant select, insert, update on public.articles to authenticated;
grant select on public.articles to anon;

drop policy if exists "anon_read_published" on public.articles;
create policy "anon_read_published" on public.articles
  for select to anon
  using (status = 'published');

drop policy if exists "auth_read_articles" on public.articles;
create policy "auth_read_articles" on public.articles
  for select to authenticated
  using (
    status = 'published'
    or author_id = auth.uid()
    or public.has_role(auth.uid(), 'editor')
  );

drop policy if exists "journalist_insert_article" on public.articles;
create policy "journalist_insert_article" on public.articles
  for insert to authenticated
  with check (
    author_id = auth.uid()
    and status in ('draft','in_review')
    and public.profile_approved(auth.uid())
  );

drop policy if exists "author_update_article" on public.articles;
create policy "author_update_article" on public.articles
  for update to authenticated
  using (author_id = auth.uid() or public.has_role(auth.uid(), 'editor'))
  with check (
    (author_id = auth.uid() and status in ('draft','in_review','changes_requested'))
    or public.has_role(auth.uid(), 'editor')
  );

-- ===== ARTICLE REVISIONS =====
create table if not exists public.article_revisions (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.articles(id) on delete cascade,
  version int not null default 1,
  title text,
  body text,
  changed_by uuid references public.profiles(id) on delete set null,
  reason text,
  created_at timestamptz not null default now()
);

create index if not exists revisions_article_idx on public.article_revisions (article_id, created_at desc);

alter table public.article_revisions enable row level security;

grant select, insert on public.article_revisions to authenticated;

drop policy if exists "auth_read_revisions" on public.article_revisions;
create policy "auth_read_revisions" on public.article_revisions
  for select to authenticated
  using (
    exists (
      select 1 from public.articles a
      where a.id = article_revisions.article_id
      and (a.author_id = auth.uid() or public.has_role(auth.uid(), 'editor'))
    )
  );

drop policy if exists "auth_insert_revisions" on public.article_revisions;
create policy "auth_insert_revisions" on public.article_revisions
  for insert to authenticated
  with check (
    changed_by = auth.uid()
    and exists (
      select 1 from public.articles a
      where a.id = article_revisions.article_id
      and (a.author_id = auth.uid() or public.has_role(auth.uid(), 'editor'))
    )
  );

-- ===== ARTICLE TAGS =====
create table if not exists public.article_tags (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.articles(id) on delete cascade,
  tag text not null,
  unique (article_id, tag)
);

create index if not exists article_tags_tag_idx on public.article_tags (tag);

alter table public.article_tags enable row level security;

grant select on public.article_tags to anon, authenticated;
grant insert, delete on public.article_tags to authenticated;

drop policy if exists "anon_read_tags" on public.article_tags;
create policy "anon_read_tags" on public.article_tags
  for select to anon, authenticated using (true);

drop policy if exists "author_manage_tags" on public.article_tags;
create policy "author_manage_tags" on public.article_tags
  for insert to authenticated
  with check (
    exists (select 1 from public.articles a where a.id = article_id and (a.author_id = auth.uid() or public.has_role(auth.uid(),'editor')))
  );

drop policy if exists "author_delete_tags" on public.article_tags;
create policy "author_delete_tags" on public.article_tags
  for delete to authenticated
  using (
    exists (select 1 from public.articles a where a.id = article_id and (a.author_id = auth.uid() or public.has_role(auth.uid(),'editor')))
  );

-- ===== ARTICLE MEDIA =====
create table if not exists public.article_media (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.articles(id) on delete cascade,
  media_id uuid not null references public.media_assets(id) on delete cascade,
  position int not null default 0
);

alter table public.article_media enable row level security;

grant select on public.article_media to anon, authenticated;
grant insert, delete on public.article_media to authenticated;

drop policy if exists "anon_read_article_media" on public.article_media;
create policy "anon_read_article_media" on public.article_media
  for select to anon, authenticated using (true);

drop policy if exists "author_link_media" on public.article_media;
create policy "author_link_media" on public.article_media
  for insert to authenticated
  with check (
    exists (select 1 from public.articles a where a.id = article_id and (a.author_id = auth.uid() or public.has_role(auth.uid(),'editor')))
  );

drop policy if exists "author_unlink_media" on public.article_media;
create policy "author_unlink_media" on public.article_media
  for delete to authenticated
  using (
    exists (select 1 from public.articles a where a.id = article_id and (a.author_id = auth.uid() or public.has_role(auth.uid(),'editor')))
  );

-- ===== EDITORIAL COMMENTS =====
create table if not exists public.editorial_comments (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.articles(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  comment text not null,
  is_internal boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists edcomments_article_idx on public.editorial_comments (article_id, created_at);

alter table public.editorial_comments enable row level security;

grant select, insert on public.editorial_comments to authenticated;

drop policy if exists "auth_read_edcomments" on public.editorial_comments;
create policy "auth_read_edcomments" on public.editorial_comments
  for select to authenticated
  using (
    author_id = auth.uid()
    or public.has_role(auth.uid(), 'editor')
    or exists (
      select 1 from public.articles a
      where a.id = editorial_comments.article_id and a.author_id = auth.uid()
    )
  );

drop policy if exists "auth_insert_edcomments" on public.editorial_comments;
create policy "auth_insert_edcomments" on public.editorial_comments
  for insert to authenticated
  with check (
    author_id = auth.uid()
    and exists (
      select 1 from public.articles a
      where a.id = editorial_comments.article_id
      and (a.author_id = auth.uid() or public.has_role(auth.uid(), 'editor'))
    )
  );

-- ===== PITCHES =====
create table if not exists public.pitches (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  category_id uuid references public.categories(id) on delete set null,
  assignee_id uuid references public.profiles(id) on delete set null,
  priority text not null default 'normal'
    check (priority in ('low','normal','high','urgent')),
  status text not null default 'planned'
    check (status in ('planned','investigating','producing','done','cancelled')),
  due_date date,
  notes text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.pitches enable row level security;

grant select, insert, update, delete on public.pitches to authenticated;

drop policy if exists "staff_read_pitches" on public.pitches;
create policy "staff_read_pitches" on public.pitches
  for select to authenticated
  using (
    assignee_id = auth.uid()
    or created_by = auth.uid()
    or public.has_role(auth.uid(), 'editor')
  );

drop policy if exists "staff_create_pitches" on public.pitches;
create policy "staff_create_pitches" on public.pitches
  for insert to authenticated
  with check (created_by = auth.uid() and public.profile_approved(auth.uid()));

drop policy if exists "staff_update_pitches" on public.pitches;
create policy "staff_update_pitches" on public.pitches
  for update to authenticated
  using (created_by = auth.uid() or assignee_id = auth.uid() or public.has_role(auth.uid(), 'editor'))
  with check (true);

drop policy if exists "staff_delete_pitches" on public.pitches;
create policy "staff_delete_pitches" on public.pitches
  for delete to authenticated
  using (public.has_role(auth.uid(), 'editor'));

-- ===== NOTIFICATIONS =====
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  link text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists notif_user_idx on public.notifications (user_id, created_at desc);

alter table public.notifications enable row level security;

grant select, update, delete on public.notifications to authenticated;

drop policy if exists "user_read_notifs" on public.notifications;
create policy "user_read_notifs" on public.notifications
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "user_update_notif" on public.notifications;
create policy "user_update_notif" on public.notifications
  for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "user_delete_notif" on public.notifications;
create policy "user_delete_notif" on public.notifications
  for delete to authenticated using (user_id = auth.uid());

-- ===== CONTACT MESSAGES =====
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text,
  category text not null default 'general'
    check (category in ('tip','correction','institutional','question','other')),
  message text not null,
  created_at timestamptz not null default now(),
  handled boolean not null default false
);

alter table public.contact_messages enable row level security;

revoke all on public.contact_messages from anon;
grant insert on public.contact_messages to anon, authenticated;
grant select, update, delete on public.contact_messages to authenticated;

drop policy if exists "anyone_insert_contact" on public.contact_messages;
create policy "anyone_insert_contact" on public.contact_messages
  for insert to anon, authenticated with check (true);

drop policy if exists "staff_read_contact" on public.contact_messages;
create policy "staff_read_contact" on public.contact_messages
  for select to authenticated
  using (public.has_role(auth.uid(), 'editor'));

drop policy if exists "staff_update_contact" on public.contact_messages;
create policy "staff_update_contact" on public.contact_messages
  for update to authenticated
  using (public.has_role(auth.uid(), 'editor')) with check (true);

drop policy if exists "staff_delete_contact" on public.contact_messages;
create policy "staff_delete_contact" on public.contact_messages
  for delete to authenticated
  using (public.has_role(auth.uid(), 'editor'));

-- ===== AUDIT LOGS =====
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  resource text,
  resource_id text,
  result text default 'success',
  justification text,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists audit_created_idx on public.audit_logs (created_at desc);
create index if not exists audit_actor_idx on public.audit_logs (actor_id);

alter table public.audit_logs enable row level security;

grant select on public.audit_logs to authenticated;

drop policy if exists "staff_read_audit" on public.audit_logs;
create policy "staff_read_audit" on public.audit_logs
  for select to authenticated
  using (public.has_role(auth.uid(), 'editor'));

-- ===== SITE SETTINGS =====
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

grant select on public.site_settings to anon, authenticated;
grant insert, update on public.site_settings to authenticated;

drop policy if exists "anyone_read_settings" on public.site_settings;
create policy "anyone_read_settings" on public.site_settings
  for select to anon, authenticated using (true);

drop policy if exists "staff_insert_settings" on public.site_settings;
create policy "staff_insert_settings" on public.site_settings
  for insert to authenticated
  with check (public.has_role(auth.uid(), 'editor'));

drop policy if exists "staff_update_settings" on public.site_settings;
create policy "staff_update_settings" on public.site_settings
  for update to authenticated
  using (public.has_role(auth.uid(), 'editor')) with check (public.has_role(auth.uid(), 'editor'));
