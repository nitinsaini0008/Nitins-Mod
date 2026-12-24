import { useParams } from 'react-router-dom';
import { CatalogView } from '@/pages/DownloadsPage';
import { CATEGORY_LABELS, type Category } from '@/lib/types';

export function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const category = (slug ?? 'other') as Category;

  if (!(category in CATEGORY_LABELS)) {
    return <CatalogView category="all" />;
  }
  return <CatalogView category={category} />;
}
