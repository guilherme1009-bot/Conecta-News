import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Menu, X, ChevronRight } from 'lucide-react';
import { Brand } from './Brand';
import { CategoryNav } from './CategoryNav';
import { todayPtBrLong } from '@/utils/format';

interface HeaderProps {
  categories: { slug: string; name: string }[];
}

export function Header({ categories }: HeaderProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/busca?q=${encodeURIComponent(query.trim())}`);
      setSearchOpen(false);
      setMobileOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      {/* Top bar */}
      <div className="hidden border-b border-ink-100 bg-ink-50 py-1.5 text-xs text-ink-500 md:block">
        <div className="container-portal flex items-center justify-between">
          <span className="capitalize">{todayPtBrLong()}</span>
          <div className="flex items-center gap-4">
            <Link to="/sobre" className="hover:text-brand-600">
              Sobre a Conecta News
            </Link>
            <Link to="/contato" className="hover:text-brand-600">
              Contato
            </Link>
            <span className="text-ink-200">|</span>
            <Link to="/jornalista/entrar" className="font-medium hover:text-brand-600">
              Área do jornalista
            </Link>
            <Link to="/redacao/entrar" className="font-medium hover:text-brand-600">
              Redação
            </Link>
          </div>
        </div>
      </div>

      {/* Main header */}
      <div className="border-b border-ink-100">
        <div className="container-portal flex items-center justify-between gap-4 py-3">
          <div className="flex items-center gap-3">
            <button
              className="rounded-md p-2 text-ink-700 hover:bg-ink-50 md:hidden"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
            <Brand to="/" />
          </div>

          <div className="hidden flex-1 max-w-md sm:block">
            <form onSubmit={submitSearch} className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" size={18} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar notícias..."
                className="w-full rounded-md border border-ink-200 bg-ink-50 py-2 pl-10 pr-3 text-sm focus:border-brand focus:bg-white focus:outline-none focus:ring-1 focus:ring-brand"
              />
            </form>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSearchOpen((v) => !v)}
              className="rounded-md p-2 text-ink-700 hover:bg-ink-50 sm:hidden"
              aria-label="Buscar"
            >
              <Search size={20} />
            </button>
          </div>
        </div>

        {/* Mobile search */}
        {searchOpen && (
          <div className="container-portal pb-3 sm:hidden">
            <form onSubmit={submitSearch} className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" size={18} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar notícias..."
                autoFocus
                className="w-full rounded-md border border-ink-200 bg-ink-50 py-2 pl-10 pr-3 text-sm focus:border-brand focus:bg-white focus:outline-none focus:ring-1 focus:ring-brand"
              />
            </form>
          </div>
        )}
      </div>

      {/* Desktop categories */}
      <div className="hidden md:block">
        <CategoryNav categories={categories} />
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-b border-ink-100 bg-white md:hidden">
          <div className="container-portal py-3">
            <nav className="flex flex-col gap-1">
              <Link to="/ultimas" onClick={() => setMobileOpen(false)} className="flex items-center justify-between py-2.5 text-sm font-semibold text-ink-800 hover:text-brand">
                Últimas <ChevronRight size={16} className="text-ink-300" />
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.slug}
                  to={`/editoria/${cat.slug}`}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between py-2.5 text-sm font-semibold text-ink-800 hover:text-brand"
                >
                  {cat.name} <ChevronRight size={16} className="text-ink-300" />
                </Link>
              ))}
              <div className="my-2 divider" />
              <Link to="/sobre" onClick={() => setMobileOpen(false)} className="py-2 text-sm text-ink-600 hover:text-brand">Sobre</Link>
              <Link to="/contato" onClick={() => setMobileOpen(false)} className="py-2 text-sm text-ink-600 hover:text-brand">Contato</Link>
              <Link to="/videos" onClick={() => setMobileOpen(false)} className="py-2 text-sm text-ink-600 hover:text-brand">Vídeos</Link>
              <div className="my-2 divider" />
              <Link to="/jornalista/entrar" onClick={() => setMobileOpen(false)} className="py-2 text-sm font-medium text-brand">Área do jornalista</Link>
              <Link to="/redacao/entrar" onClick={() => setMobileOpen(false)} className="py-2 text-sm font-medium text-brand">Redação</Link>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
