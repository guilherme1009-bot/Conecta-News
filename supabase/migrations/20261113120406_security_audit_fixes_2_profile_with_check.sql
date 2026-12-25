/*
# Correção 2: proteção contra auto-alteração de status

A tabela profiles precisa continuar permitindo o próprio UPDATE para o fluxo
do perfil público (nome, bio, foto). O WITH CHECK impede que o resultado
da linha mude o approval_status para outro valor — apenas editores+ (via
approve_journalist, SECURITY DEFINER, que não usa essa policy) podem mudá-lo.

Também impede que o usuário altere o próprio email (que é a identidade usada
no login e nas verificações internas).
*/

drop policy if exists "user_update_own_profile" on public.profiles;
create policy "user_update_own_profile" on public.profiles
  for update to authenticated
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and approval_status = (select p.approval_status from public.profiles p where p.id = auth.uid())
    and email = (select p.email from public.profiles p where p.id = auth.uid())
  );
