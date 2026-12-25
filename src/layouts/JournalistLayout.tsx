import { Navigate, Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useRole } from '@/hooks/useRole';
import type { UserRole } from '@/types';
import { supabase } from '@/services/supabase';
import { Brand } from '@/components/Brand';
import {
  LayoutDashboard,
  FileText,
  Bell,
  User,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

function logAccess(userId: string, action: 'login' | 'logout') {
  const ua = navigator.userAgent.slice(0, 300);
  supabase
    .from('journalist_access_logs')
    .insert({ user_id: userId, action, user_agent: ua })
    .then(() => {});
}

interface ProtectedRouteProps {
  minRole?: UserRole;
  requireEditor?: boolean;
}

export function ProtectedRoute({ minRole, requireEditor }: ProtectedRouteProps) {
  const { user, profile, loading } = useAuth();
  const { hasRole } = useRole();
  const location = useLocation();

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center text-sm text-ink-400">Verificando acesso…</div>;
  }
  if (!user || profile?.approval_status === 'suspended') {
    return <Navigate to={requireEditor ? '/redacao/entrar' : '/jornalista/entrar'} state={{ from: location }} replace />;
  }
  if (minRole && !hasRole(minRole)) {
    return <Navigate to={requireEditor ? '/redacao/entrar' : '/jornalista/painel'} replace />;
  }
  return <Outlet />;
}

const JOURNALIST_NAV = [
  { to: '/jornalista/painel', label: 'Painel', icon: LayoutDashboard },
  { to: '/jornalista/noticias', label: 'Minhas notícias', icon: FileText },
  { to: '/jornalista/notificacoes', label: 'Notificações', icon: Bell },
  { to: '/jornalista/perfil', label: 'Perfil', icon: User },
];

export function JournalistLayout() {
  const { profile, user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const loggedLogin = useRef(false);

  useEffect(() => {
    if (user && !loggedLogin.current) {
      loggedLogin.current = true;
      logAccess(user.id, 'login');
    }
  }, [user]);

  const handleSignOut = async () => {
    if (user) logAccess(user.id, 'logout');
    await signOut();
  };

  return (
    <div className="min-h-screen bg-ink-50">
      <header className="sticky top-0 z-40 border-b border-ink-100 bg-white">
        <div className="flex items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-4">
            <button className="rounded-md p-2 text-ink-600 hover:bg-ink-50 md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
            <Brand variant="light" to="/jornalista/painel" height={26} />
            <span className="hidden text-xs font-semibold uppercase tracking-wide text-ink-400 sm:block">Área do jornalista</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-ink-500 sm:block">
              {profile?.approval_status === 'pending' && 'Pendente'}
              {profile?.approval_status === 'approved' && 'Aprovado'}
              {profile?.approval_status === 'rejected' && 'Recusado'}
              {profile?.approval_status === 'suspended' && 'Suspenso'}
            </span>
            <Link to="/" className="text-sm text-brand-600 hover:underline">Ver portal</Link>
            <button onClick={handleSignOut} className="btn-ghost text-ink-600"><LogOut size={16} /> Sair</button>
          </div>
        </div>
      </header>

      <div className="flex">
        <aside className={`fixed inset-y-0 left-0 z-30 mt-14 w-60 border-r border-ink-100 bg-white transition-transform md:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
          <nav className="p-4">
            <ul className="space-y-1">
              {JOURNALIST_NAV.map((item) => {
                const Icon = item.icon;
                const active = location.pathname.startsWith(item.to);
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onClick={() => setOpen(false)}
                      className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                        active ? 'bg-brand-50 text-brand-700' : 'text-ink-600 hover:bg-ink-50'
                      }`}
                    >
                      <Icon size={18} /> {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        <main className={`flex-1 p-4 sm:p-6 md:ml-60`}>
          {open && <div className="fixed inset-0 z-20 bg-black/20 md:hidden" onClick={() => setOpen(false)} />}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
