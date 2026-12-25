import { useEffect, useState } from 'react';
import { supabaseUrl, supabaseAnonKey } from '@/services/supabase';

export type AdSlot = 'home_top' | 'sidebar' | 'in_feed' | 'article';

interface AdData {
  id: string;
  name: string;
  description: string | null;
  clickUrl: string;
  imageUrl: string | null;
  mobileUrl: string | null;
  endsAt: string;
}

interface AdBannerProps {
  slot: AdSlot;
  variant?: 'leaderboard' | 'sidebar' | 'feed' | 'article';
  className?: string;
}

/**
 * Busca um anúncio ativo para o slot na Edge Function (que valida o período
 * da campanha no servidor e registra a impressão). Quando não há campanha,
 * o componente não renderiza nada — sem espaços vazios.
 */
export function AdBanner({ slot, variant = 'leaderboard', className = '' }: AdBannerProps) {
  const [ad, setAd] = useState<AdData | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(`${supabaseUrl}/functions/v1/ads-serve?slot=${encodeURIComponent(slot)}`, {
          headers: { Authorization: `Bearer ${supabaseAnonKey}` },
        });
        if (!res.ok) throw new Error(`ads-serve ${res.status}`);
        const data: unknown = await res.json();
        if (!active) return;
        if (data && typeof data === 'object' && 'ad' in data) {
          setAd((data as { ad: AdData | null }).ad);
        }
      } catch {
        // silencioso: anúncio é acessório, nunca bloqueia a página
      } finally {
        if (active) setLoaded(true);
      }
    })();
    return () => { active = false; };
  }, [slot]);

  if (!loaded || !ad) return null;

  const img = ad.imageUrl ?? ad.mobileUrl;
  const mobileImg = ad.mobileUrl ?? ad.imageUrl;
  if (!img && !mobileImg) return null;

  const sizes: Record<string, string> = {
    leaderboard: 'mx-auto max-h-32 w-auto max-w-full rounded-lg object-contain sm:max-h-40',
    sidebar: 'w-full rounded-lg object-cover',
    feed: 'mx-auto max-h-36 w-auto max-w-full rounded-lg object-contain',
    article: 'mx-auto max-h-40 w-auto max-w-full rounded-lg object-contain',
  };

  return (
    <div className={className}>
      <a
        href={ad.clickUrl}
        target="_blank"
        rel="noopener noreferrer sponsored"
        className="block"
        aria-label={`Publicidade: ${ad.name}`}
      >
        <picture>
          {mobileImg && ad.mobileUrl && <source media="(max-width: 640px)" srcSet={mobileImg} />}
          <img src={img ?? undefined} alt={ad.name} loading="lazy" className={sizes[variant]} />
        </picture>
        <p className="mt-1 text-center text-[10px] font-semibold uppercase tracking-widest text-ink-300">
          Publicidade
        </p>
      </a>
    </div>
  );
}
