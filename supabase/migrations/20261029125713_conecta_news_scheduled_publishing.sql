/*
# Agendamento automático de publicações

1. Mecanismo
- Ativa a extensão pg_cron, o agendador do próprio banco de dados.
- Cria um job que roda a cada minuto e publica as matérias agendadas cujo horário já chegou.

2. Novas funções
- schedule_article(article_id, scheduled_for): editor agenda uma matéria aprovada para uma data e hora futuras. Muda o estado para "agendada" e avisa o jornalista.
- publish_due_articles(): publica todas as matérias agendadas com horário vencido, define a data de publicação e avisa os jornalistas. Só o agendador do banco pode executá-la.

3. Segurança
- schedule_article exige papel de editor ou superior e só aceita matérias aprovadas ou já agendadas.
- publish_due_articles não é acessível a usuários (anon/authenticated).

4. Notas
- A função de agendar valida que o horário é futuro.
- Migração idempotente: pode ser reaplicada sem efeitos colaterais.
*/

CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA extensions;

CREATE OR REPLACE FUNCTION public.schedule_article(p_article_id uuid, p_scheduled_for timestamptz)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_status text;
  v_author uuid;
  v_title text;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;
  IF NOT public.has_role(v_uid, 'editor') THEN
    RAISE EXCEPTION 'Not authorized to schedule';
  END IF;
  IF p_scheduled_for <= now() THEN
    RAISE EXCEPTION 'Scheduled time must be in the future';
  END IF;

  SELECT status, author_id, title INTO v_status, v_author, v_title
  FROM public.articles WHERE id = p_article_id FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Article not found';
  END IF;
  IF v_status NOT IN ('approved', 'scheduled') THEN
    RAISE EXCEPTION 'Only approved articles can be scheduled';
  END IF;

  UPDATE public.articles
    SET status = 'scheduled',
        scheduled_for = p_scheduled_for,
        updated_at = now()
    WHERE id = p_article_id;

  IF v_author IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, type, title, body, link)
    VALUES (v_author, 'status_change', 'Matéria agendada',
            'A matéria "' || v_title || '" foi agendada para publicação.', '/jornalista/noticias');
  END IF;

  RETURN true;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.schedule_article(uuid, timestamptz) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.schedule_article(uuid, timestamptz) TO authenticated;

CREATE OR REPLACE FUNCTION public.publish_due_articles()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count integer;
BEGIN
  WITH due AS (
    UPDATE public.articles
      SET status = 'published',
          published_at = coalesce(published_at, scheduled_for),
          scheduled_for = NULL,
          updated_at = now()
      WHERE status = 'scheduled' AND scheduled_for <= now()
      RETURNING id, author_id, title
  ), notes AS (
    INSERT INTO public.notifications (user_id, type, title, body, link)
    SELECT author_id, 'published', 'Matéria publicada',
           'Sua matéria "' || title || '" foi publicada.', '/jornalista/noticias'
    FROM due WHERE author_id IS NOT NULL
    RETURNING 1
  )
  SELECT count(*) INTO v_count FROM due;

  RETURN v_count;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.publish_due_articles() FROM PUBLIC, anon, authenticated;

SELECT cron.schedule(
  'publish-scheduled-articles',
  '* * * * *',
  $$SELECT public.publish_due_articles()$$
);
