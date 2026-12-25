/*
# Perfil público de autor acessível para visitantes

## Problema
A página pública do jornalista consultava a tabela de perfis diretamente.
Visitantes não logados só enxergam perfis aprovados (política de leitura),
então perfis pendentes/suspensos resultavam em "perfil não encontrado".

## Mudanças
1. Nova função `get_public_author(p_slug text)` (SECURITY DEFINER): retorna
   APENAS colunas públicas do perfil (id, nome público, bio, foto,
   especialidades, slug, status) para qualquer perfil existente.
   Não expõe e-mail nem dados sensíveis. Aceita slug ou id.
2. EXECUTE concedido a anon e authenticated (página pública).

## Segurança
- SECURITY DEFINER com search_path fixo; retorno limitado a colunas públicas.
- Nenhum dado sensível (e-mail, datas internas) é exposto.
*/

create or replace function public.get_public_author(p_slug text)
returns table (
  id uuid,
  public_name text,
  bio text,
  photo_url text,
  specialties text[],
  slug text,
  approval_status text
)
language sql
security definer
set search_path = public
as $$
  select pr.id, pr.public_name, pr.bio, pr.photo_url, pr.specialties, pr.slug, pr.approval_status
  from public.profiles pr
  where pr.slug = p_slug or pr.id::text = p_slug
  limit 1;
$$;

revoke execute on function public.get_public_author(text) from public;
grant execute on function public.get_public_author(text) to anon, authenticated;
