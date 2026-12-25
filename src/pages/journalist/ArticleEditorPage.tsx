import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Save, Send, Eye, ArrowLeft, X } from 'lucide-react';
import { supabase } from '@/services/supabase';
import { useAuth } from '@/hooks/useAuth';
import { useCategories } from '@/hooks/useCategories';
import { ImageUploader } from '@/components/ImageUploader';
import type { Article } from '@/types';
import { slugify } from '@/utils/format';
import { sanitizeArticleHtml } from '@/utils/sanitize';

export function ArticleEditorPage() {
  const { id } = useParams<{ id?: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { categories } = useCategories();

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [slug, setSlug] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [body, setBody] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [tags, setTags] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageAlt, setImageAlt] = useState('');
  const [imageCaption, setImageCaption] = useState('');
  const [imageCredit, setImageCredit] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!id) return;
    (async () => {
      const { data } = await supabase
        .from('articles')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (data) {
        const a = data as Article;
        setTitle(a.title);
        setSubtitle(a.subtitle ?? '');
        setSlug(a.slug);
        setExcerpt(a.excerpt ?? '');
        setBody(a.body ?? '');
        setCategoryId(a.category_id ?? '');
        setImageUrl(a.featured_image_url ?? '');
        setImageAlt(a.featured_image_alt ?? '');
        setImageCaption(a.featured_image_caption ?? '');
        setImageCredit(a.featured_image_credit ?? '');
        const { data: tagRows } = await supabase.from('article_tags').select('tag').eq('article_id', id);
        setTags((tagRows ?? []).map((t: { tag: string }) => t.tag).join(', '));
      }
      setLoading(false);
    })();
  }, [id]);

  const markDirty = () => setDirty(true);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.id) return;
    if (title.trim().length < 3) {
      setError('Informe um título.');
      return;
    }
    setSaving(true);
    setError('');
    const finalSlug = slug.trim() || slugify(title);

    const payload = {
      title: title.trim(),
      slug: finalSlug,
      subtitle: subtitle.trim() || null,
      excerpt: excerpt.trim() || null,
      body,
      author_id: profile.id,
      category_id: categoryId || null,
      featured_image_url: imageUrl.trim() || null,
      featured_image_alt: imageAlt.trim() || null,
      featured_image_caption: imageCaption.trim() || null,
      featured_image_credit: imageCredit.trim() || null,
      status: 'draft' as const,
    };

    try {
      if (isEdit) {
        const { error: upErr } = await supabase.from('articles').update(payload).eq('id', id);
        if (upErr) throw upErr;
      } else {
        const { data, error: insErr } = await supabase.from('articles').insert(payload).select('id').single();
        if (insErr) throw insErr;
        if (data) navigate(`/jornalista/noticias/${data.id}/editar`);
      }

      // tags
      const tagList = tags.split(',').map((t) => t.trim()).filter(Boolean);
      if (id) {
        await supabase.from('article_tags').delete().eq('article_id', id);
        if (tagList.length) {
          await supabase.from('article_tags').insert(tagList.map((t) => ({ article_id: id, tag: t })));
        }
      }

      setDirty(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao salvar.');
    } finally {
      setSaving(false);
    }
  };

  const sendForReview = async () => {
    if (!id) {
      await save(new Event('submit') as unknown as React.FormEvent);
    }
    const articleId = id;
    if (!articleId) return;
    setSaving(true);
    const { error } = await supabase.rpc('set_article_status', { p_article_id: articleId, p_status: 'in_review' });
    if (error) {
      setError(error.message);
    } else {
      navigate('/jornalista/noticias');
    }
    setSaving(false);
  };

  if (loading) return <p className="py-10 text-sm text-ink-400">Carregando…</p>;

  if (preview) {
    return (
      <div className="mx-auto max-w-2xl">
        <button onClick={() => setPreview(false)} className="mb-4 inline-flex items-center gap-1 text-sm text-brand-600 hover:underline">
          <ArrowLeft size={14} /> Voltar à edição
        </button>
        {imageUrl && <img src={imageUrl} alt={imageAlt} className="mb-4 aspect-video w-full rounded-lg object-cover" />}
        <h1 className="font-display text-3xl font-extrabold text-ink">{title}</h1>
        {subtitle && <p className="mt-2 text-lg text-ink-500">{subtitle}</p>}
        <div className="prose-editorial mt-6" dangerouslySetInnerHTML={{ __html: sanitizeArticleHtml(body) }} />
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-display text-2xl font-extrabold text-ink">
          {isEdit ? 'Editar matéria' : 'Nova matéria'}
        </h1>
        <div className="flex items-center gap-2">
          <button onClick={() => setPreview(true)} className="btn-secondary"><Eye size={16} /> Prévia</button>
          <button onClick={save} disabled={saving} className="btn-secondary"><Save size={16} /> Salvar rascunho</button>
          {isEdit && <button onClick={sendForReview} disabled={saving} className="btn-primary"><Send size={16} /> Enviar para revisão</button>}
        </div>
      </div>

      {dirty && <p className="mt-2 text-xs text-amber-600">Você tem alterações não salvas.</p>}

      <form onSubmit={save} className="mt-6 space-y-5">
        <div>
          <label className="label" htmlFor="title">Título *</label>
          <input id="title" className="input text-lg" value={title} onChange={(e) => { setTitle(e.target.value); markDirty(); if (!isEdit) setSlug(slugify(e.target.value)); }} required />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="slug">Slug</label>
            <input id="slug" className="input font-mono text-sm" value={slug} onChange={(e) => { setSlug(e.target.value); markDirty(); }} />
          </div>
          <div>
            <label className="label" htmlFor="category">Editoria</label>
            <select id="category" className="input" value={categoryId} onChange={(e) => { setCategoryId(e.target.value); markDirty(); }}>
              <option value="">Selecione...</option>
              {categories.filter((c) => c.slug !== 'ultimas').map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="label" htmlFor="subtitle">Subtítulo</label>
          <input id="subtitle" className="input" value={subtitle} onChange={(e) => { setSubtitle(e.target.value); markDirty(); }} />
        </div>

        <div>
          <label className="label" htmlFor="excerpt">Resumo</label>
          <textarea id="excerpt" className="input min-h-20 resize-y" value={excerpt} onChange={(e) => { setExcerpt(e.target.value); markDirty(); }} maxLength={300} />
          <p className="mt-1 text-xs text-ink-400">{excerpt.length}/300</p>
        </div>

        <div>
          <label className="label" htmlFor="body">Corpo da reportagem *</label>
          <textarea
            id="body"
            className="input min-h-96 resize-y font-mono text-sm leading-relaxed"
            value={body}
            onChange={(e) => { setBody(e.target.value); markDirty(); }}
            placeholder="Use HTML: <p>, <h2>, <h3>, <ul><li>, <blockquote>, <a>, <img>"
            required
          />
          <p className="mt-1 text-xs text-ink-400">O conteúdo é sanitizado antes da exibição.</p>
        </div>

        <div>
          <label className="label" htmlFor="tags">Tags (separadas por vírgula)</label>
          <input id="tags" className="input" value={tags} onChange={(e) => { setTags(e.target.value); markDirty(); }} placeholder="política, eleições, Paraná" />
        </div>

        <fieldset className="rounded-lg border border-ink-100 p-4">
          <legend className="px-2 text-sm font-semibold text-ink-700">Imagem principal</legend>
          <div className="space-y-3">
            <ImageUploader
              imageUrl={imageUrl}
              onUrlChange={(url) => { setImageUrl(url); markDirty(); }}
              altText={imageAlt}
              onAltChange={(alt) => { setImageAlt(alt); markDirty(); }}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="imgAlt">Texto alternativo</label>
                <input id="imgAlt" className="input" value={imageAlt} onChange={(e) => { setImageAlt(e.target.value); markDirty(); }} />
              </div>
              <div>
                <label className="label" htmlFor="imgCredit">Crédito</label>
                <input id="imgCredit" className="input" value={imageCredit} onChange={(e) => { setImageCredit(e.target.value); markDirty(); }} />
              </div>
            </div>
            <div>
              <label className="label" htmlFor="imgCaption">Legenda</label>
              <input id="imgCaption" className="input" value={imageCaption} onChange={(e) => { setImageCaption(e.target.value); markDirty(); }} />
            </div>
          </div>
        </fieldset>

        {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <div className="flex items-center gap-2">
          <button type="submit" disabled={saving} className="btn-primary"><Save size={16} /> Salvar rascunho</button>
          <Link to="/jornalista/noticias" className="btn-ghost"><X size={16} /> Cancelar</Link>
        </div>
      </form>
    </div>
  );
}
