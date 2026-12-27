'use client';

import { useCollectionCafes } from '@/hooks/supabase/collection/useCollectionCafes';
import { useAuthStatus } from '@/hooks/ui/useAuthStatus';
import { findLatestDrawnCard } from '@/utils/shared/collectionView';

/**
 * 카드 한 장
 * @param id 주소의 카드 ID. null이면 뽑은 카드 중 가장 최근 것입니다
 * @returns 방금 뽑은 카드는 목록을 다시 읽을 때까지 없을 수 있습니다. 그동안은 isPending입니다
 */
export function useCollectionCard(id: string | null) {
  const authStatus = useAuthStatus();
  const { collectionCafes, isPending, isFetching, isError, refetch } =
    useCollectionCafes();

  const card =
    (id
      ? collectionCafes.find(cafe => String(cafe.id) === id)
      : findLatestDrawnCard(collectionCafes)) ?? null;

  return {
    card,
    isPending: !card && (authStatus === 'checking' || isPending || isFetching),
    isError,
    refetch,
  };
}
