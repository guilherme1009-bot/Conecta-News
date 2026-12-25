import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { supabase } from '@/services/supabase';
import { useAuth } from '@/hooks/useAuth';

export function SettingsPage() {
  const { profile } = useAuth();
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const defaults: Record<string, string> = {
    site_name: 'Conecta News',
    site_description: 'Portal de jornalismo digital com apuração, análise e cobertura.',
    contact_email: '',
    social_twitter: '',
    social_facebook: '',
    social_instagram: '',
    seo_title: 'Conecta News — Jornalismo digital',
    seo_description: 'Cobertura de Brasil, Paraná, Mundo, Política, Economia, Tecnologia e mais.',
  };

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('site_settings').select('key, value');
      const map: Record<string, string> = { ...defaults };
      (data ?? []).forEach((s: { key: string; value: { v?: string } | string }) => {
        const v = typeof s.value === 'string' ? s.value : (s.value.v ?? '');
        map[s.key] = v;
      });
      setSettings(map);
      setLoading(false);
    })();
  }, []);

  const save = async () => {
    if (!profile?.id) return;
    setSaving(true);
    setSaved(false);
    for (const [key, value] of Object.entries(settings)) {
      await supabase
        .from('site_settings')
        .upsert({ key, value: { v: value }, updated_by: profile.id, updated_at: new Date().toISOString() });
    }
    setSaving(false);
    setSaved(true);
  };

  if (loading) return <p className="py-10 text-sm text-ink-400">Carregando…</p>;

  const fields: { key: string; label: string; type?: string }[] = [
    { key: 'site_name', label: 'Nome do portal' },
    { key: 'site_description', label: 'Descrição institucional', type: 'textarea' },
    { key: 'contact_email', label: 'E-mail de contato' },
    { key: 'social_twitter', label: 'Twitter / X (URL)' },
    { key: 'social_facebook', label: 'Facebook (URL)' },
    { key: 'social_instagram', label: 'Instagram (URL)' },
    { key: 'seo_title', label: 'Título SEO padrão' },
    { key: 'seo_description', label: 'Descrição SEO padrão', type: 'textarea' },
  ];

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-2xl font-extrabold text-ink">Configurações</h1>
      <p className="mt-1 text-sm text-ink-500">Configurações gerais do portal. As cores oficiais são fixas.</p>

      <div className="mt-4 rounded-md border border-ink-100 bg-ink-50 p-3 text-sm text-ink-600">
        Cores oficiais: azul #0057D8, branco #FFFFFF, preto #000000. Não editáveis.
      </div>

      <div className="mt-6 space-y-4">
        {fields.map((f) => (
          <div key={f.key}>
            <label className="label">{f.label}</label>
            {f.type === 'textarea' ? (
              <textarea className="input min-h-20 resize-y" value={settings[f.key] ?? ''} onChange={(e) => setSettings({ ...settings, [f.key]: e.target.value })} />
            ) : (
              <input className="input" value={settings[f.key] ?? ''} onChange={(e) => setSettings({ ...settings, [f.key]: e.target.value })} />
            )}
          </div>
        ))}
        {saved && <p className="rounded-md bg-green-50 p-3 text-sm text-green-700">Configurações salvas.</p>}
        <button onClick={save} disabled={saving} className="btn-primary"><Save size={16} /> Salvar configurações</button>
      </div>
    </div>
  );
}
