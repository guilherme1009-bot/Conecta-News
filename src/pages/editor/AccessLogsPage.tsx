import { useEffect, useState, useMemo } from 'react';
import { supabase } from '@/services/supabase';
import type { JournalistAccessLog, Profile } from '@/types';
import { formatPtBrDateTime, relativeTime } from '@/utils/format';
import { LogIn, LogOut, Activity, Search, TrendingUp, Users, CalendarClock } from 'lucide-react';

type LogRow = JournalistAccessLog & {
  profiles: Pick<Profile, 'public_name' | 'email' | 'photo_url'> | null;
};

interface UserStat {
  user_id: string;
  public_name: string;
  email: string;
  photo_url: string | null;
  total_entries: number;
  last_access: string | null;
}

export function AccessLogsPage() {
  const [logs, setLogs] = useState<LogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [actionFilter, setActionFilter] = useState<'all' | 'login' | 'logout'>('all');

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('journalist_access_logs')
        .select('*, profiles:profiles!journalist_access_logs_user_id_fkey(public_name, email, photo_url)')
        .order('created_at', { ascending: false })
        .limit(500);
      setLogs((data ?? []) as unknown as LogRow[]);
      setLoading(false);
    })();
  }, []);

  const userStats = useMemo<UserStat[]>(() => {
    const map = new Map<string, UserStat>();
    for (const log of logs) {
      const uid = log.user_id;
      const name = log.profiles?.public_name ?? '—';
      const email = log.profiles?.email ?? '—';
      const photo = log.profiles?.photo_url ?? null;
      if (!map.has(uid)) {
        map.set(uid, { user_id: uid, public_name: name, email, photo_url: photo, total_entries: 0, last_access: null });
      }
      const stat = map.get(uid)!;
      if (log.action === 'login') stat.total_entries += 1;
      if (!stat.last_access || log.created_at > stat.last_access) {
        stat.last_access = log.created_at;
      }
    }
    return Array.from(map.values()).sort((a, b) => b.total_entries - a.total_entries);
  }, [logs]);

  const filteredLogs = useMemo(() => {
    return logs.filter((l) => {
      if (actionFilter !== 'all' && l.action !== actionFilter) return false;
      const q = filter.toLowerCase();
      if (!q) return true;
      return (
        l.profiles?.public_name?.toLowerCase().includes(q) ||
        l.profiles?.email?.toLowerCase().includes(q)
      );
    });
  }, [logs, filter, actionFilter]);

  const totalLogins = logs.filter((l) => l.action === 'login').length;
  const totalLogouts = logs.filter((l) => l.action === 'logout').length;
  const uniqueUsers = userStats.length;

  if (loading) return <p className="py-10 text-sm text-ink-400">Carregando…</p>;

  const stats = [
    { label: 'Total de entradas', value: totalLogins, icon: LogIn, color: 'text-brand-600 bg-brand-50' },
    { label: 'Total de saídas', value: totalLogouts, icon: LogOut, color: 'text-ink-600 bg-ink-100' },
    { label: 'Jornalistas ativos', value: uniqueUsers, icon: Users, color: 'text-green-600 bg-green-50' },
    { label: 'Registros', value: logs.length, icon: Activity, color: 'text-amber-600 bg-amber-50' },
  ];

  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold text-ink">Monitoramento de acessos</h1>
      <p className="mt-1 text-sm text-ink-500">
        Acompanhe as entradas e saídas dos jornalistas na área restrita do portal.
      </p>

      {/* Stats cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="card p-5">
              <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-md ${s.color}`}>
                <Icon size={20} />
              </div>
              <p className="text-2xl font-bold text-ink">{s.value}</p>
              <p className="text-sm text-ink-500">{s.label}</p>
            </div>
          );
        })}
      </div>

      {/* Per-user summary */}
      <div className="mt-8">
        <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-ink">
          <TrendingUp size={18} /> Resumo por jornalista
        </h2>
        <div className="card divide-y divide-ink-100">
          {userStats.length === 0 ? (
            <p className="p-6 text-sm text-ink-400">Nenhum acesso registrado ainda.</p>
          ) : (
            userStats.map((u) => (
              <div key={u.user_id} className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  {u.photo_url ? (
                    <img src={u.photo_url} alt={u.public_name} className="h-10 w-10 rounded-full object-cover" />
                  ) : (
                    <div className="h-10 w-10 rounded-full bg-brand-100 text-center text-sm font-bold leading-10 text-brand-700">
                      {u.public_name.charAt(0)}
                    </div>
                  )}
                  <div>
                    <p className="font-medium text-ink">{u.public_name}</p>
                    <p className="text-xs text-ink-400">{u.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-sm font-bold text-ink">{u.total_entries}</p>
                    <p className="text-xs text-ink-400">entradas</p>
                  </div>
                  <div className="hidden text-right sm:block">
                    <p className="flex items-center gap-1 text-xs text-ink-500">
                      <CalendarClock size={12} />
                      {u.last_access ? relativeTime(u.last_access) : '—'}
                    </p>
                    <p className="text-xs text-ink-400">último acesso</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Detailed log */}
      <div className="mt-8">
        <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-ink">
          <Activity size={18} /> Histórico detalhado
        </h2>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" size={16} />
            <input
              className="input pl-9"
              placeholder="Buscar por nome ou e-mail..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            {(['all', 'login', 'logout'] as const).map((a) => (
              <button
                key={a}
                onClick={() => setActionFilter(a)}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  actionFilter === a ? 'bg-brand text-white' : 'bg-ink-50 text-ink-600 hover:bg-ink-100'
                }`}
              >
                {a === 'all' ? 'Todos' : a === 'login' ? 'Entradas' : 'Saídas'}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 card divide-y divide-ink-100">
          {filteredLogs.length === 0 ? (
            <p className="p-6 text-center text-sm text-ink-400">Nenhum registro encontrado.</p>
          ) : (
            filteredLogs.map((log) => (
              <div key={log.id} className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  {log.profiles?.photo_url ? (
                    <img src={log.profiles.photo_url} alt={log.profiles.public_name} className="h-8 w-8 rounded-full object-cover" />
                  ) : (
                    <div className="h-8 w-8 rounded-full bg-ink-100 text-center text-xs font-bold leading-8 text-ink-500">
                      {(log.profiles?.public_name ?? '?').charAt(0)}
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium text-ink">{log.profiles?.public_name ?? '—'}</p>
                    <p className="text-xs text-ink-400">{log.profiles?.email ?? '—'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span
                    className={`badge ${
                      log.action === 'login'
                        ? 'bg-green-50 text-green-700'
                        : 'bg-ink-100 text-ink-600'
                    }`}
                  >
                    {log.action === 'login' ? (
                      <><LogIn size={12} className="mr-1 inline" /> Entrou</>
                    ) : (
                      <><LogOut size={12} className="mr-1 inline" /> Saiu</>
                    )}
                  </span>
                  <div className="hidden text-right sm:block">
                    <p className="text-xs text-ink-500">{formatPtBrDateTime(log.created_at)}</p>
                    <p className="text-xs text-ink-400">{relativeTime(log.created_at)}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
