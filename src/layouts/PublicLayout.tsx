import { Outlet } from 'react-router-dom';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useCategories } from '@/hooks/useCategories';

export function PublicLayout() {
  const { categories } = useCategories();
  const navCats = categories.filter((c) => c.slug !== 'ultimas');

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header categories={navCats} />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer categories={navCats} />
    </div>
  );
}
