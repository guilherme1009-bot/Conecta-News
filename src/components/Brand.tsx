import { Link } from 'react-router-dom';

type Variant = 'light' | 'dark' | 'blue';

interface BrandProps {
  variant?: Variant;
  to?: string | null;
  className?: string;
  height?: number;
}

/**
 * Marca oficial da Conecta News.
 *
 * Usa os arquivos vetoriais oficiais, sem redesenhar:
 *  - /logocoenctanewsofc.svg       → logo azul e preta sobre fundo branco (variant: light/dark)
 *  - /logocoenctanewsofc-white.svg → logo branca sobre fundo azul (variant: blue)
 *
 * A proporção original do SVG (1518×528) é preservada com
 * width: auto e object-fit: contain. O tamanho é controlado apenas
 * pela propriedade `height`, garantindo consistência em todas as
 * superfícies (cabeçalho, rodapé, autenticação e painéis).
 * Não há slogan.
 */
export function Brand({ variant = 'light', to = '/', className = '', height = 28 }: BrandProps) {
  const src =
    variant === 'blue'
      ? '/logocoenctanewsofc-white.svg'
      : '/logocoenctanewsofc.svg';

  const logo = (
    <img
      src={src}
      alt="Conecta News"
      style={{
        height: `${height}px`,
        width: 'auto',
        maxWidth: '100%',
        objectFit: 'contain',
      }}
      className={`block ${className}`}
    />
  );

  if (to === null) return logo;
  return (
    <Link to={to} aria-label="Conecta News — início" className="inline-block">
      {logo}
    </Link>
  );
}
