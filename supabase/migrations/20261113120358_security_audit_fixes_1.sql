/*
# Correções de segurança da auditoria

1. Perfis: impede que o usuário altere campos sensíveis do próprio cadastro
   (approval_status, email, role-related). Somente campos de perfil público
   podem ser editados pelo dono.
2. Papéis: SELECT restrito ao próprio papel (e a editores+, usados na gestão
   de usuários). Remove todos os grants de anon.
3. Funções internas: get_role e log_audit_internal deixam de ser executáveis
   pelos clientes (log_audit_internal é chamado apenas por outras funções
   privilegiadas, que rodam como dono e não dependem do grant).
4. Higiene de grants: remove privilégios de escrita de anon em todas as
   tabelas, exceto o INSERT em contact_messages (formulário público).
*/

-- ===== 1. PROFILES: UPDATE restrito a colunas de perfil público =====
revoke update on table public.profiles from authenticated;
grant update (public_name, full_name, bio, photo_url, specialties, links, slug, updated_at)
  on public.profiles to authenticated;

revoke insert, update, delete on table public.profiles from anon;

-- ===== 2. ROLES: leitura apenas do próprio papel, ou editor+ =====
drop policy if exists "user_read_own_role" on public.roles;
create policy "user_read_own_role" on public.roles
  for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(), 'editor'));

revoke all on table public.roles from anon;

-- ===== 3. Funções internas fora do alcance dos clientes =====
revoke execute on function public.get_role(uuid) from public, anon, authenticated;
revoke execute on function public.log_audit_internal(uuid, text, text, text, text, text) from public, anon, authenticated;
revoke execute on function public.has_role(uuid, text) from public, anon;
revoke execute on function public.profile_approved(uuid) from public, anon;

-- ===== 4. Higiene: anon não escreve em nada; apenas INSERT público em contato =====
revoke insert, update, delete on table public.articles from anon;
revoke insert, update, delete on table public.article_tags from anon;
revoke insert, update, delete on table public.article_revisions from anon;
revoke insert, update, delete on table public.article_media from anon;
revoke insert, update, delete on table public.editorial_comments from anon;
revoke insert, update, delete on table public.audit_logs from anon;
revoke insert, update, delete on table public.notifications from anon;
revoke insert, update, delete on table public.pitches from anon;
revoke insert, update, delete on table public.media_assets from anon;
revoke insert, update, delete on table public.journalist_access_logs from anon;
revoke insert, update, delete on table public.site_settings from anon;
revoke update, delete on table public.contact_messages from anon;
revoke insert on table public.contact_messages from anon;
grant insert on table public.contact_messages to anon;
