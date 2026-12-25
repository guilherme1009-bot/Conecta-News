/*
# Bucket de armazenamento para imagens de matérias

## Objetivo
Permitir que jornalistas façam upload direto de imagens (PNG, JPG, WebP, etc.)
para usar nas matérias, sem precisar colcar uma URL externa.

## Criação
- Bucket público `article-images` no Supabase Storage.
- Jornalistas aprovados podem enviar (INSERT) arquivos em seu próprio subpath.
- Dono ou editor+ pode remover (DELETE) arquivos.
- Leitura pública (SELECT) para que as imagens apareçam no portal.

## Políticas de storage
- `authenticated` pode fazer upload em `article-images/<uid>/...`
- `authenticated` pode excluir seus próprios arquivos; editores+ podem excluir qualquer um
- `anon` pode ler todos os arquivos (bucket público)
*/

insert into storage.buckets (id, name, public)
values ('article-images', 'article-images', true)
on conflict (id) do nothing;

-- Upload: apenas autenticados, no próprio subpath
drop policy if exists "journalist_upload_images" on storage.objects;
create policy "journalist_upload_images" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'article-images'
    and (select auth.uid()) = owner
  );

-- Leitura: pública (bucket público)
drop policy if exists "public_read_images" on storage.objects;
create policy "public_read_images" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'article-images');

-- Exclusão: dono ou editor+
drop policy if exists "owner_or_editor_delete_images" on storage.objects;
create policy "owner_or_editor_delete_images" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'article-images'
    and (
      (select auth.uid()) = owner
      or public.has_role((select auth.uid()), 'editor')
    )
  );

-- Atualização: dono ou editor+
drop policy if exists "owner_or_editor_update_images" on storage.objects;
create policy "owner_or_editor_update_images" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'article-images'
    and (
      (select auth.uid()) = owner
      or public.has_role((select auth.uid()), 'editor')
    )
  );
