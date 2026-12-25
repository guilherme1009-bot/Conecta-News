/*
# Permitir agendar matérias direto da revisão

1. Alteração
- schedule_article passa a aceitar matérias em revisão (in_review), além de aprovadas e já agendadas.

2. Segurança
- Continua exigindo papel de editor ou superior e horário futuro.
- Permissões de execução inalteradas (somente usuários autenticados).
*/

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
  IF v_status NOT IN ('in_review', 'approved', 'scheduled') THEN
    RAISE EXCEPTION 'Article cannot be scheduled from status %', v_status;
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
