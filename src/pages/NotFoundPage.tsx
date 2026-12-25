import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="container-portal flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-display text-7xl font-extrabold text-brand">404</p>
      <h1 className="mt-4 font-display text-2xl font-bold text-ink">Página não encontrada</h1>
      <p className="mt-2 max-w-md text-ink-500">
        A página que você procura pode ter sido movida, renomeada ou não existe mais.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Link to="/" className="btn-primary">
          <Home size={16} /> Voltar ao início
        </Link>
        <button onClick={() => history.back()} className="btn-secondary">
          <ArrowLeft size={16} /> Voltar
        </button>
      </div>
    </div>
  );
}
