import { NavLink } from 'react-router-dom';

interface CategoryNavProps {
  categories: { slug: string; name: string }[];
}

export function CategoryNav({ categories }: CategoryNavProps) {
  return (
    <nav className="border-b border-ink-100 bg-white" aria-label="Editorias">
      <div className="container-portal">
        <ul className="scrollbar-hide flex items-center gap-1 overflow-x-auto py-0">
          <li>
            <NavLink
              to="/ultimas"
              className={({ isActive }) =>
                `block whitespace-nowrap px-4 py-3 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'border-b-2 border-brand text-brand'
                    : 'text-ink-700 hover:text-brand'
                }`
              }
            >
              Últimas
            </NavLink>
          </li>
          {categories.map((cat) => (
            <li key={cat.slug}>
              <NavLink
                to={`/editoria/${cat.slug}`}
                className={({ isActive }) =>
                  `block whitespace-nowrap px-4 py-3 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'border-b-2 border-brand text-brand'
                      : 'text-ink-700 hover:text-brand'
                  }`
                }
              >
                {cat.name}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
