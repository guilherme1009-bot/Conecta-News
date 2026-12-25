import { useEffect, useState } from 'react';
import { supabase } from '@/services/supabase';
import type { Category } from '@/types';

let cached: Category[] | null = null;

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>(cached ?? []);
  const [loading, setLoading] = useState(!cached);

  useEffect(() => {
    if (cached) return;
    let active = true;
    (async () => {
      const { data } = await supabase
        .from('categories')
        .select('*')
        .order('display_order')
        .eq('is_active', true);
      if (active && data) {
        cached = data as Category[];
        setCategories(data as Category[]);
      }
      if (active) setLoading(false);
    })();
    return () => { active = false; };
  }, []);

  return { categories, loading };
}
