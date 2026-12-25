import { Link } from 'react-router-dom';
import { Brand } from './Brand';

interface FooterProps {
  categories: { slug: string; name: string }[];
}

export function Footer({ categories }: FooterProps) {
  return (
    <footer className="mt-16 border-t-4 border-brand bg-ink-50">
      <div className="container-portal py-12">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <Brand variant="light" to="/" />
            <p className="mt-4 text-sm leading-relaxed text-ink-500">
              Portal de jornalismo digital comprometido com a apuração, a precisão
              e a transparência da informação.
            </p>
          </div>

          <div>
            <h3 className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-ink-800">
              Editorias
            </h3>
            <ul className="space-y-2">
              {categories.slice(0, 6).map((c) => (
                <li key={c.slug}>
                  <Link to={`/editoria/${c.slug}`} className="text-sm text-ink-600 hover:text-brand">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-ink-800">
              Institucional
            </h3>
            <ul className="space-y-2">
              <li><Link to="/sobre" className="text-sm text-ink-600 hover:text-brand">Sobre</Link></li>
              <li><Link to="/contato" className="text-sm text-ink-600 hover:text-brand">Contato</Link></li>
              <li><Link to="/politica-editorial" className="text-sm text-ink-600 hover:text-brand">Política editorial</Link></li>
              <li><Link to="/correcao-de-noticias" className="text-sm text-ink-600 hover:text-brand">Correção de notícias</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-ink-800">
              Legal
            </h3>
            <ul className="space-y-2">
              <li><Link to="/politica-de-privacidade" className="text-sm text-ink-600 hover:text-brand">Política de privacidade</Link></li>
              <li><Link to="/termos-de-uso" className="text-sm text-ink-600 hover:text-brand">Termos de uso</Link></li>
              <li><Link to="/videos" className="text-sm text-ink-600 hover:text-brand">Vídeos</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-ink-200 pt-6 sm:flex-row">
          <p className="text-xs text-ink-500">
            © {new Date().getFullYear()} Conecta News. Todos os direitos reservados.
          </p>
          <p className="text-xs text-ink-400">
            Identidade visual oficial da Conecta News.
          </p>
        </div>
      </div>
    </footer>
  );
}
