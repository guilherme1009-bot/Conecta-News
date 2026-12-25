import { Link } from 'react-router-dom';
import type { ArticleWithRelations } from '@/types';
import { relativeTime, truncate } from '@/utils/format';

interface ArticleCardProps {
  article: ArticleWithRelations;
  variant?: 'default' | 'compact' | 'horizontal' | 'minimal';
}

export function ArticleCard({ article, variant = 'default' }: ArticleCardProps) {
  const category = article.categories;
  const author = article.profiles;
  const href = `/noticia/${article.slug}`;
  const catHref = category ? `/editoria/${category.slug}` : null;

  if (variant === 'minimal') {
    return (
      <Link to={href} className="group block">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
          {category?.name}
        </p>
        <h3 className="mt-1 font-display text-base font-bold leading-snug text-ink transition-colors group-hover:text-brand">
          {article.title}
        </h3>
        <p className="mt-1 text-xs text-ink-400">{relativeTime(article.published_at)}</p>
      </Link>
    );
  }

  if (variant === 'compact') {
    return (
      <Link to={href} className="group flex gap-3">
        {article.featured_image_url ? (
          <img
            src={article.featured_image_url}
            alt={article.featured_image_alt ?? article.title}
            loading="lazy"
            className="h-16 w-20 shrink-0 rounded-md object-cover"
          />
        ) : (
          <div className="h-16 w-20 shrink-0 rounded-md bg-ink-100" />
        )}
        <div className="min-w-0 flex-1">
          {category && (
            <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-600">
              {category.name}
            </p>
          )}
          <h3 className="mt-0.5 line-clamp-3 font-display text-sm font-bold leading-snug text-ink transition-colors group-hover:text-brand">
            {article.title}
          </h3>
        </div>
      </Link>
    );
  }

  if (variant === 'horizontal') {
    return (
      <Link to={href} className="group flex flex-col gap-4 sm:flex-row">
        {article.featured_image_url ? (
          <img
            src={article.featured_image_url}
            alt={article.featured_image_alt ?? article.title}
            loading="lazy"
            className="h-48 w-full shrink-0 rounded-md object-cover sm:h-32 sm:w-48"
          />
        ) : (
          <div className="h-48 w-full shrink-0 rounded-md bg-ink-100 sm:h-32 sm:w-48" />
        )}
        <div className="min-w-0 flex-1">
          {category && catHref && (
            <Link
              to={catHref}
              onClick={(e) => e.stopPropagation()}
              className="text-xs font-semibold uppercase tracking-wide text-brand-600 hover:underline"
            >
              {category.name}
            </Link>
          )}
          <h3 className="mt-1 font-display text-lg font-bold leading-snug text-ink transition-colors group-hover:text-brand">
            {article.title}
          </h3>
          {article.excerpt && (
            <p className="mt-1.5 line-clamp-2 text-sm text-ink-500">
              {truncate(article.excerpt, 160)}
            </p>
          )}
          <div className="mt-2 flex items-center gap-2 text-xs text-ink-400">
            {author && <span>por {author.public_name}</span>}
            <span>·</span>
            <span>{relativeTime(article.published_at ?? article.created_at)}</span>
          </div>
        </div>
      </Link>
    );
  }

  // default
  return (
    <Link to={href} className="group block">
      {article.featured_image_url ? (
        <img
          src={article.featured_image_url}
          alt={article.featured_image_alt ?? article.title}
          loading="lazy"
          className="mb-3 aspect-[16/10] w-full rounded-md object-cover"
        />
      ) : (
        <div className="mb-3 aspect-[16/10] w-full rounded-md bg-ink-100" />
      )}
      {category && catHref && (
        <Link
          to={catHref}
          onClick={(e) => e.stopPropagation()}
          className="text-xs font-semibold uppercase tracking-wide text-brand-600 hover:underline"
        >
          {category.name}
        </Link>
      )}
      <h3 className="mt-1 font-display text-lg font-bold leading-snug text-ink transition-colors group-hover:text-brand">
        {article.title}
      </h3>
      {article.excerpt && (
        <p className="mt-1.5 line-clamp-3 text-sm text-ink-500">
          {truncate(article.excerpt, 200)}
        </p>
      )}
      <div className="mt-2 flex items-center gap-2 text-xs text-ink-400">
        {author && <span>por {author.public_name}</span>}
        <span>·</span>
        <span>{relativeTime(article.published_at ?? article.created_at)}</span>
      </div>
    </Link>
  );
}
