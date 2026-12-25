import { useEffect, useState } from 'react';
import { MoreVertical, Shield, UserCog, X } from 'lucide-react';
import { supabase } from '@/services/supabase';
import { useAuth } from '@/hooks/useAuth';
import type { Profile, UserRole } from '@/types';
import { ROLE_LABELS, formatPtBrDate, formatPtBrDateTime } from '@/utils/format';

type UserRow = Profile & { role?: UserRole; menuOpen?: boolean };

export function UsersPage() {
  const { profile: me } = useAuth();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [detail, setDetail] = useState<UserRow | null>(null);

  useEffect(() => {
    (async () => {
      const { data: profiles } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });
      const { data: roles } = await supabase.from('roles').select('user_id, role');
      const roleMap = new Map<string, UserRole>();
      (roles ?? []).forEach((r: { user_id: string; role: UserRole }) => roleMap.set(r.user_id, r.role));
      setUsers((profiles ?? []).map((p) => ({ ...(p as Profile), role: roleMap.get(p.id) })));
      setLoading(false);
    })();
  }, []);

  const assign = async (userId: string, role: string) => {
    setError('');
    const { error } = await supabase.rpc('assign_role', { p_user_id: userId, p_role: role });
    if (error) {
      setError(error.message);
    } else {
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: role as UserRole } : u)));
      setDetail((d) => (d && d.id === userId ? { ...d, role: role as UserRole } : d));
    }
  };

  if (loading) return <p className="py-10 text-sm text-ink-400">Carregando…</p>;

  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold text-ink">Usuários</h1>
      <p className="mt-1 text-sm text-ink-500">Gestão de papéis e permissões internas.</p>

      <div className="mt-4 rounded-md border border-blue-200 bg-blue-50 p-3 text-sm text-blue-700">
        <Shield className="inline" size={16} /> Apenas administradores podem alterar papéis. O sistema impede remover o último administrador ou auto-rebaixar.
      </div>
      {error && <p className="mt-3 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="mt-6 card divide-y divide-ink-100">
        {users.map((u) => (
          <div key={u.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              {u.photo_url ? (
                <img src={u.photo_url} alt={u.public_name} className="h-10 w-10 rounded-full object-cover" />
              ) : (
                <div className="h-10 w-10 rounded-full bg-ink-100 text-center text-sm font-bold leading-10 text-ink-500">{u.public_name.charAt(0)}</div>
              )}
              <div>
                <p className="font-medium text-ink">{u.public_name}</p>
                <p className="text-xs text-ink-400">{u.email} · {formatPtBrDate(u.created_at)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <UserCog size={16} className="text-ink-400" />
              <select
                className="input w-40 text-sm"
                value={u.role ?? 'journalist'}
                onChange={(e) => assign(u.id, e.target.value)}
                disabled={u.id === me?.id}
              >
                {Object.entries(ROLE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
              {u.id === me?.id && <span className="text-xs text-ink-400">(você)</span>}
              <div className="relative">
                <button
                  type="button"
                  aria-label={`Ver dados de ${u.public_name}`}
                  className="rounded-md p-1.5 text-ink-400 hover:bg-ink-50 hover:text-ink"
                  onClick={() => setUsers((prev) => prev.map((x) => ({ ...x, menuOpen: x.id === u.id ? !x.menuOpen : false })))}
                >
                  <MoreVertical size={18} />
                </button>
                {u.menuOpen && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setUsers((prev) => prev.map((x) => ({ ...x, menuOpen: false })))} />
                    <div className="absolute right-0 top-9 z-40 w-48 overflow-hidden rounded-lg border border-ink-100 bg-white py-1 shadow-lg">
                      <button
                        className="block w-full px-4 py-2 text-left text-sm text-ink hover:bg-ink-50"
                        onClick={() => {
                          setDetail(u);
                          setUsers((prev) => prev.map((x) => ({ ...x, menuOpen: false })));
                        }}
                      >
                        Ver dados completos
                      </button>
                      {u.slug && (
                        <a
                          href={`/autor/${u.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block w-full px-4 py-2 text-left text-sm text-ink hover:bg-ink-50"
                        >
                          Ver perfil público
                        </a>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {detail && <UserDetailModal user={detail} isMe={detail.id === me?.id} onAssign={assign} onClose={() => setDetail(null)} />}
    </div>
  );
}

function UserDetailModal({
  user,
  isMe,
  onAssign,
  onClose,
}: {
  user: UserRow;
  isMe: boolean;
  onAssign: (userId: string, role: string) => Promise<void>;
  onClose: () => void;
}) {
  const specialties = (user.specialties ?? []) as string[];
  const links = user.links as unknown;
  const linkList = Array.isArray(links)
    ? (links as Array<{ label?: string; url?: string } | string>)
    : [];

  const rows: Array<[string, string]> = [
    ['Nome público', user.public_name ?? '—'],
    ['Nome completo', user.full_name ?? '—'],
    ['E-mail', user.email ?? '—'],
    ['Papel', ROLE_LABELS[user.role ?? 'journalist'] ?? user.role ?? '—'],
    ['Status do cadastro', user.approval_status ?? '—'],
    ['Slug público', user.slug ?? '—'],
    ['Criado em', formatPtBrDateTime(user.created_at)],
    ['Atualizado em', formatPtBrDateTime(user.updated_at)],
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4" onClick={onClose}>
      <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            {user.photo_url ? (
              <img src={user.photo_url} alt={user.public_name} className="h-12 w-12 rounded-full object-cover" />
            ) : (
              <div className="h-12 w-12 rounded-full bg-brand text-center text-lg font-bold leading-12 text-white">
                {user.public_name?.charAt(0) ?? '?'}
              </div>
            )}
            <div>
              <h2 className="font-display text-lg font-extrabold text-ink">{user.public_name}</h2>
              <p className="text-xs text-ink-400">{user.email}</p>
            </div>
          </div>
          <button onClick={onClose} aria-label="Fechar" className="rounded-md p-1.5 text-ink-400 hover:bg-ink-50 hover:text-ink">
            <X size={18} />
          </button>
        </div>

        <dl className="mt-5 divide-y divide-ink-100">
          {rows.map(([k, v]) => (
            <div key={k} className="flex gap-4 py-2.5">
              <dt className="w-40 shrink-0 text-xs font-semibold uppercase tracking-wide text-ink-400">{k}</dt>
              <dd className="min-w-0 break-words text-sm text-ink">{v}</dd>
            </div>
          ))}
        </dl>

        {user.bio && (
          <div className="mt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Biografia</p>
            <p className="mt-1 text-sm leading-relaxed text-ink-600">{user.bio}</p>
          </div>
        )}

        {specialties.length > 0 && (
          <div className="mt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Editorias de interesse</p>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {specialties.map((s, i) => (
                <span key={i} className="badge-brand">{s}</span>
              ))}
            </div>
          </div>
        )}

        {linkList.length > 0 && (
          <div className="mt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Links</p>
            <ul className="mt-1 space-y-1">
              {linkList.map((l, i) => {
                const url = typeof l === 'string' ? l : l.url ?? '';
                const label = typeof l === 'string' ? url : l.label ?? url;
                return (
                  <li key={i}>
                    {url ? (
                      <a href={url} target="_blank" rel="noopener noreferrer" className="text-sm text-brand-600 hover:underline">
                        {label}
                      </a>
                    ) : (
                      <span className="text-sm text-ink-600">{label}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <div className="mt-6 border-t border-ink-100 pt-4">
          <label className="label" htmlFor="detail-role">Papel do usuário</label>
          <select
            id="detail-role"
            className="input mt-1 text-sm"
            value={user.role ?? 'journalist'}
            onChange={(e) => onAssign(user.id, e.target.value)}
            disabled={isMe}
          >
            {Object.entries(ROLE_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
          {isMe && <p className="mt-1 text-xs text-ink-400">Você não pode alterar o próprio papel.</p>}
        </div>
      </div>
    </div>
  );
}
