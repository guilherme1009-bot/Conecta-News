/*
# Bucket privado para criativos do Conecta Ads

1. Novo bucket `ads-creatives` (PRIVADO): banners das campanhas não ficam
   publicamente acessíveis por URL permanente. O portal recebe as imagens via
   URL assinada de curta duração gerada pela Edge Function ads-serve; o painel
   gera URLs assinadas para pré-visualização.

2. Políticas de storage:
   - INSERT: apenas editores+, e o objeto deve pertencer ao próprio dono
     (owner = auth.uid()).
   - UPDATE/DELETE: apenas editores+ (dono ou staff).
   - SELECT: apenas editores+ (necessário para upload/replace via console).
   - Leitura pública: NENHUMA (bucket privado).

3. Limites de tamanho e formato são validados na aplicação (imagem, máx 10 MB).
*/

insert into storage.buckets (id, name, public)
values ('ads-creatives', 'ads-creatives', false)
on conflict (id) do nothing;

drop policy if exists "ads_staff_upload_creatives" on storage.objects;
create policy "ads_staff_upload_creatives" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'ads-creatives'
    and owner = (select auth.uid())
    and public.has_role((select auth.uid()), 'editor')
  );

drop policy if exists "ads_staff_update_creatives" on storage.objects;
create policy "ads_staff_update_creatives" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'ads-creatives'
    and public.has_role((select auth.uid()), 'editor')
  );

drop policy if exists "ads_staff_delete_creatives" on storage.objects;
create policy "ads_staff_delete_creatives" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'ads-creatives'
    and public.has_role((select auth.uid()), 'editor')
  );

drop policy if exists "ads_staff_read_creatives" on storage.objects;
create policy "ads_staff_read_creatives" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'ads-creatives'
    and public.has_role((select auth.uid()), 'editor')
  );
