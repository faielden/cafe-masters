import { Metadata } from 'next';
import { getCollectionCafeById } from '@/data/supabase/collection';
import { IPageParams } from '@/types/shared/page';

export async function generateMetadata({ params }: IPageParams): Promise<Metadata> {
  const { id } = await params;
  const cafeId = Number(id);
  const cafe = cafeId ? await getCollectionCafeById(cafeId) : null;

  return {
    title: cafe?.name ?? '카드',
    description: '모은 카드를 확인해보세요.',
    alternates: {
      canonical: `https://www.cafe-masters.com/collection/detail/${id}`
    },
  };
}

export default function CollectionDetailPage() {
  return null;
}
