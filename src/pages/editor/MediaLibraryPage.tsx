import { useEffect, useRef, useState } from 'react';
import { Plus, Trash2, Search, Upload, Loader2 } from 'lucide-react';
import { supabase } from '@/services/supabase';
import { useAuth } from '@/hooks/useAuth';
import type { MediaAsset } from '@/types';
import { formatPtBrDate } from '@/utils/format';

const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml'];
const MAX_SIZE = 100 * 1024 * 1024;

export function MediaLibraryPage() {
  const { profile } = useAuth();
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showUpload, setShowUpload] = useState(false);
  const [form, setForm] = useState({ name: '', file_url: '', alt_text: '', caption: '', credit: '', source: '' });
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('media_assets').select('*').order('created_at', { ascending: false });
      setAssets((data ?? []) as MediaAsset[]);
      setLoading(false);
    })();
  }, []);

  const handleFileUpload = async (file: File) => {
    if (!profile?.id) return;
    setUploadError('');

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setUploadError('Formato não suportado. Use PNG, JPG, WebP, GIF ou SVG.');
      return;
    }
    if (file.size > MAX_SIZE) {
      setUploadError('Arquivo muito grande. Tamanho máximo: 100 MB.');
      return;
    }

    setUploading(true);
    const ext = file.name.split('.').pop()?.toLowerCase() ?? 'png';
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const filePath = `${profile.id}/${fileName}`;

    const { error: upErr } = await supabase.storage
      .from('article-images')
      .upload(filePath, file, { contentType: file.type, upsert: false });

    if (upErr) {
      setUploadError('Falha ao enviar arquivo. Tente novamente.');
      setUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage
      .from('article-images')
      .getPublicUrl(filePath);

    setForm((prev) => ({
      ...prev,
      name: prev.name || file.name.replace(/\.[^.]+$/, ''),
      file_url: urlData.publicUrl,
    }));
    setUploading(false);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.id) return;
    setUploading(true);
    const { data } = await supabase
      .from('media_assets')
      .insert({
        name: form.name,
        file_url: form.file_url,
        file_type: form.file_url.match(/\.(jpg|jpeg|png|webp|gif|svg)$/i)?.[0] ?? 'image',
        alt_text: form.alt_text || null,
        caption: form.caption || null,
        credit: form.credit || null,
        source: form.source || null,
        uploaded_by: profile.id,
        is_public: true,
      })
      .select('*')
      .single();
    if (data) {
      setAssets((prev) => [data as MediaAsset, ...prev]);
      setForm({ name: '', file_url: '', alt_text: '', caption: '', credit: '', source: '' });
      setShowUpload(false);
    }
    setUploading(false);
  };

  const remove = async (id: string) => {
    await supabase.from('media_assets').delete().eq('id', id);
    setAssets((prev) => prev.filter((a) => a.id !== id));
  };

  const filtered = assets.filter((a) => a.name.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <p className="py-10 text-sm text-ink-400">Carregando…</p>;

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-extrabold text-ink">Biblioteca de mídia</h1>
        <button onClick={() => setShowUpload(!showUpload)} className="btn-primary"><Plus size={16} /> Enviar mídia</button>
      </div>

      {showUpload && (
        <form onSubmit={submit} className="mt-6 card space-y-4 p-5">
          <div>
            <label className="label">Nome do arquivo *</label>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label className="label">Enviar arquivo</label>
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) handleFileUpload(f); }}
              className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-ink-200 bg-ink-50 px-4 py-6 text-center transition-colors hover:border-brand hover:bg-brand-50"
            >
              {uploading ? (
                <><Loader2 className="animate-spin text-brand" size={24} /><p className="text-sm text-ink-500">Enviando…</p></>
              ) : (
                <><div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand"><Upload size={18} /></div><p className="text-sm font-medium text-ink-700">Clique ou arraste uma imagem</p><p className="text-xs text-ink-400">PNG, JPG, WebP, GIF ou SVG — até 100 MB</p></>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                className="hidden"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFileUpload(f); e.target.value = ''; }}
              />
            </div>
            {uploadError && <p className="mt-2 text-xs text-red-600">{uploadError}</p>}
          </div>
          <div>
            <label className="label">Ou cole uma URL</label>
            <input className="input" value={form.file_url} onChange={(e) => setForm({ ...form, file_url: e.target.value })} placeholder="https://..." />
            {form.file_url && <img src={form.file_url} alt="prévia" className="mt-2 h-24 w-24 rounded-md object-cover" />}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Texto alternativo</label>
              <input className="input" value={form.alt_text} onChange={(e) => setForm({ ...form, alt_text: e.target.value })} />
            </div>
            <div>
              <label className="label">Crédito</label>
              <input className="input" value={form.credit} onChange={(e) => setForm({ ...form, credit: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Legenda</label>
            <input className="input" value={form.caption} onChange={(e) => setForm({ ...form, caption: e.target.value })} />
          </div>
          <button type="submit" disabled={uploading} className="btn-primary">{uploading ? 'Enviando…' : 'Salvar'}</button>
        </form>
      )}

      <div className="mt-6 relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" size={16} />
        <input className="input pl-9" placeholder="Buscar mídia..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {filtered.length === 0 ? (
          <p className="col-span-full p-8 text-center text-sm text-ink-400">Nenhum arquivo na biblioteca.</p>
        ) : (
          filtered.map((a) => (
            <div key={a.id} className="card overflow-hidden">
              <div className="aspect-square bg-ink-50">
                {a.file_url.startsWith('http') ? (
                  <img src={a.file_url} alt={a.alt_text ?? a.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-ink-300">sem imagem</div>
                )}
              </div>
              <div className="p-3">
                <p className="truncate text-sm font-medium text-ink">{a.name}</p>
                <p className="text-xs text-ink-400">{formatPtBrDate(a.created_at)}</p>
                {a.credit && <p className="text-xs text-ink-400">Crédito: {a.credit}</p>}
                <button onClick={() => remove(a.id)} className="mt-2 text-xs text-red-500 hover:underline"><Trash2 size={12} className="inline" /> Remover</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
