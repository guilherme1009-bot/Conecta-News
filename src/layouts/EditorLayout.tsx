import { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Brand } from '@/components/Brand';
import { useAuth } from '@/hooks/useAuth';
import { useRole } from '@/hooks/useRole';
import {
  LayoutDashboard,
  FileText,
  Clock,
  Users,
  Tags,
  ImageIcon,
  Megaphone,
  UserCog,
  Settings,
  ScrollText,
  ClipboardList,
  CheckSquare,
  CalendarClock,
  LogOut,
  Menu,
  X,
  Activity,
} from 'lucide-react';

const NAV = [
  { to: '/redacao', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { to: '/redacao/pautas', label: 'Pautas', icon: ClipboardList },
  { to: '/redacao/revisao', label: 'Revisão', icon: CheckSquare },
  { to: '/redacao/noticias', label: 'Notícias', icon: FileText },
  { to: '/redacao/agendamentos', label: 'Agendamentos', icon: CalendarClock },
  { to: '/redacao/jornalistas', label: 'Jornalistas', icon: Users },
  { to: '/redacao/editorias', label: 'Editorias', icon: Tags },
  { to: '/redacao/midias', label: 'Mídias', icon: ImageIcon },
  { to: '/redacao/ads', label: 'Conecta Ads', icon: Megaphone },
  { to: '/redacao/usuarios', label: 'Usuários', icon: UserCog, minRole: 'admin' as const },
  { to: '/redacao/configuracoes', label: 'Configurações', icon: Settings },
  { to: '/redacao/auditoria', label: 'Auditoria', icon: ScrollText },
  { to: '/redacao/acessos', label: 'Acessos', icon: Activity, minRole: 'admin' as const },
];

export function EditorLayout() {
  const { profile, signOut } = useAuth();
  const { role } = useRole();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const visible = NAV.filter((n) => !n.minRole || role === n.minRole);

  return (
    <div className="min-h-screen bg-ink-50">
      <header className="sticky top-0 z-40 border-b border-ink-800 bg-ink text-white">
        <div className="flex items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-4">
            <button className="rounded-md p-2 text-ink-200 hover:bg-ink-800 md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
            <Brand variant="blue" to="/redacao" height={24} />
            <span className="hidden text-xs font-semibold uppercase tracking-wide text-ink-300 sm:block">Central de redação</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-ink-300 sm:block">{profile?.public_name}</span>
            <Link to="/" className="text-sm text-brand-300 hover:text-white">Ver portal</Link>
            <button onClick={signOut} className="btn-ghost text-ink-200 hover:bg-ink-800"><LogOut size={16} /> Sair</button>
          </div>
        </div>
      </header>

      <div className="flex">
        <aside className={`fixed inset-y-0 left-0 z-30 mt-14 w-56 border-r border-ink-800 bg-ink text-ink-200 transition-transform md:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
          <nav className="p-3">
            <ul className="space-y-0.5">
              {visible.map((item) => {
                const Icon = item.icon;
                const active = item.exact ? location.pathname === item.to : location.pathname.startsWith(item.to);
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onClick={() => setOpen(false)}
                      className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                        active ? 'bg-brand text-white' : 'text-ink-200 hover:bg-ink-800'
                      }`}
                    >
                      <Icon size={17} /> {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        <main className="flex-1 p-4 sm:p-6 md:ml-56">
          {open && <div className="fixed inset-0 z-20 bg-black/40 md:hidden" onClick={() => setOpen(false)} />}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
