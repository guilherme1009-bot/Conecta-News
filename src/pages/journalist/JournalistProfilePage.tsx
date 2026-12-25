import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { supabase } from '@/services/supabase';
import { useAuth } from '@/hooks/useAuth';
import { useCategories } from '@/hooks/useCategories';
import { slugify } from '@/utils/format';
import type { Profile } from '@/types';

export function JournalistProfilePage() {
  const { profile, refresh } = useAuth();
  const { categories } = useCategories();
  const [publicName, setPublicName] = useState(profile?.public_name ?? '');
  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [photoUrl, setPhotoUrl] = useState(profile?.photo_url ?? '');
  const [specialties, setSpecialties] = useState<string[]>(profile?.specialties ?? []);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const toggleSpecialty = (slug: string) => {
    setSpecialties((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.id) return;
    setSaving(true);
    setError('');
    setSaved(false);
    const { error } = await supabase
      .from('profiles')
      .update({
        public_name: publicName.trim(),
        full_name: fullName.trim() || null,
        bio: bio.trim() || null,
        photo_url: photoUrl.trim() || null,
        specialties: specialties.length ? specialties : null,
        slug: profile.slug ?? slugify(publicName),
        updated_at: new Date().toISOString(),
      })
      .eq('id', profile.id);
    if (error) {
      setError(error.message);
    } else {
      setSaved(true);
      await refresh();
    }
    setSaving(false);
  };

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-2xl font-extrabold text-ink">Perfil</h1>
      <p className="mt-1 text-sm text-ink-500">Edite as informações públicas visíveis aos leitores.</p>

      <form onSubmit={save} className="mt-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="pubName">Nome público</label>
            <input id="pubName" className="input" value={publicName} onChange={(e) => setPublicName(e.target.value)} required />
          </div>
          <div>
            <label className="label" htmlFor="fullName">Nome completo</label>
            <input id="fullName" className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="photo">URL da foto de perfil</label>
          <input id="photo" className="input" value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} placeholder="https://..." />
          {photoUrl && <img src={photoUrl} alt="Prévia" className="mt-2 h-16 w-16 rounded-full object-cover" />}
        </div>
        <div>
          <label className="label" htmlFor="bio">Biografia</label>
          <textarea id="bio" className="input min-h-24 resize-y" value={bio} onChange={(e) => setBio(e.target.value)} maxLength={1000} />
        </div>
        <div>
          <label className="label">Editorias de interesse</label>
          <div className="flex flex-wrap gap-2">
            {categories.filter((c) => c.slug !== 'ultimas').map((c) => (
              <button key={c.id} type="button" onClick={() => toggleSpecialty(c.slug)}
                className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${specialties.includes(c.slug) ? 'bg-brand text-white' : 'bg-ink-50 text-ink-700 hover:bg-ink-100'}`}>
                {c.name}
              </button>
            ))}
          </div>
        </div>
        {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {saved && <p className="rounded-md bg-green-50 p-3 text-sm text-green-700">Perfil atualizado.</p>}
        <button type="submit" disabled={saving} className="btn-primary"><Save size={16} /> Salvar alterações</button>
      </form>
    </div>
  );
}

export function JournalistNotificationsPage() {
  const { profile } = useAuth();
  const [notifs, setNotifs] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile?.id) return;
    (async () => {
      const { data } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', profile.id)
        .order('created_at', { ascending: false });
      setNotifs((data ?? []) as NotificationItem[]);
      setLoading(false);
    })();
  }, [profile?.id]);

  const markAllRead = async () => {
    if (!profile?.id) return;
    await supabase.from('notifications').update({ is_read: true }).eq('user_id', profile.id).eq('is_read', false);
    setNotifs((prev) => prev.map((n) => ({ ...n, is_read: true })));
  };

  if (loading) return <p className="py-10 text-sm text-ink-400">Carregando…</p>;

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-extrabold text-ink">Notificações</h1>
        {notifs.some((n) => !n.is_read) && (
          <button onClick={markAllRead} className="text-sm text-brand-600 hover:underline">Marcar todas como lidas</button>
        )}
      </div>
      <div className="mt-5 card divide-y divide-ink-100">
        {notifs.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink-400">Sem notificações.</p>
        ) : (
          notifs.map((n) => (
            <div key={n.id} className={`p-4 ${!n.is_read ? 'bg-brand-50/40' : ''}`}>
              <p className="text-sm font-medium text-ink">{n.title}</p>
              {n.body && <p className="mt-0.5 text-sm text-ink-500">{n.body}</p>}
              <p className="mt-1 text-xs text-ink-400">{new Date(n.created_at).toLocaleString('pt-BR')}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

type NotificationItem = { id: string; title: string; body: string | null; is_read: boolean; created_at: string };
