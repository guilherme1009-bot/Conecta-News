import { useRef, useState } from 'react';
import { Upload, Loader2, Image as ImageIcon, X } from 'lucide-react';
import { supabase } from '@/services/supabase';
import { useAuth } from '@/hooks/useAuth';

interface ImageUploaderProps {
  imageUrl: string;
  onUrlChange: (url: string) => void;
  altText: string;
  onAltChange: (alt: string) => void;
}

const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml'];
const MAX_SIZE = 100 * 1024 * 1024;

export function ImageUploader({ imageUrl, onUrlChange, altText, onAltChange }: ImageUploaderProps) {
  const { user } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (file: File) => {
    setError('');

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Formato não suportado. Use PNG, JPG, WebP, GIF ou SVG.');
      return;
    }
    if (file.size > MAX_SIZE) {
      setError('A imagem é muito grande. Tamanho máximo: 100 MB.');
      return;
    }
    if (!user) {
      setError('Você precisa estar logado para enviar imagens.');
      return;
    }

    setUploading(true);
    const ext = file.name.split('.').pop()?.toLowerCase() ?? 'png';
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const filePath = `${user.id}/${fileName}`;

    const { error: upErr } = await supabase.storage
      .from('article-images')
      .upload(filePath, file, { contentType: file.type, upsert: false });

    if (upErr) {
      setError('Falha ao enviar a imagem. Tente novamente.');
      setUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage
      .from('article-images')
      .getPublicUrl(filePath);

    onUrlChange(urlData.publicUrl);
    if (!altText) onAltChange(file.name.replace(/\.[^.]+$/, ''));
    setUploading(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const removeImage = () => {
    onUrlChange('');
  };

  return (
    <div className="space-y-3">
      {/* Drop zone */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-ink-200 bg-ink-50 px-4 py-8 text-center transition-colors hover:border-brand hover:bg-brand-50"
      >
        {uploading ? (
          <>
            <Loader2 className="animate-spin text-brand" size={28} />
            <p className="text-sm text-ink-500">Enviando imagem…</p>
          </>
        ) : (
          <>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand">
              <Upload size={22} />
            </div>
            <p className="text-sm font-medium text-ink-700">Clique ou arraste uma imagem aqui</p>
            <p className="text-xs text-ink-400">PNG, JPG, WebP, GIF ou SVG — até 100 MB</p>
          </>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
            e.target.value = '';
          }}
        />
      </div>

      {error && (
        <p className="rounded-md bg-red-50 p-2 text-xs text-red-700">{error}</p>
      )}

      {/* Preview + URL field */}
      {imageUrl && (
        <div className="relative overflow-hidden rounded-lg border border-ink-100">
          <img src={imageUrl} alt={altText || 'prévia'} className="aspect-video w-full object-cover" />
          <button
            type="button"
            onClick={removeImage}
            className="absolute right-2 top-2 rounded-full bg-black/60 p-1.5 text-white transition-colors hover:bg-black/80"
            aria-label="Remover imagem"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Manual URL option */}
      <div className="flex items-center gap-2">
        <div className="h-px flex-1 bg-ink-100" />
        <span className="text-xs text-ink-400">ou cole uma URL</span>
        <div className="h-px flex-1 bg-ink-100" />
      </div>
      <div className="relative">
        <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" size={16} />
        <input
          className="input pl-9"
          value={imageUrl.startsWith('http') ? '' : imageUrl}
          onChange={(e) => onUrlChange(e.target.value)}
          placeholder="https://..."
        />
      </div>
    </div>
  );
}
