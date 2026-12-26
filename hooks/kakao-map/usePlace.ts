'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useBookmarkCafes } from '@/hooks/supabase/bookmark';
import { useCollectionCafes } from '@/hooks/supabase/collection';
import { useRecommendationCafes } from '@/hooks/supabase/recommendation';
import { placeQuery } from '@/queries/kakao-map/place';
import type { IPlace } from '@/types/shared/place';
import { findCafe } from '@/utils/kakao-map/places';

const toPlace = (
  placeId: string,
  { name, address, coordX, coordY }: Omit<IPlace, 'placeId'>,
): IPlace => ({ placeId, name, address, coordX, coordY });

/**
 * 장소 ID로 카페 한 곳을 찾습니다
 * @description 내 목록과 추천 → 이미 받은 검색 결과 → 카카오에서 이름으로 찾기 순서입니다.
 * 끝까지 없으면 place가 null이고 isPending이 false입니다.
 * @param name 공유한 주소의 ?name=. 비어 있으면 카카오에서 찾지 않습니다
 */
export function usePlace(placeId: string, name: string) {
  const queryClient = useQueryClient();
  const collection = useCollectionCafes();
  const bookmark = useBookmarkCafes();
  const recommendation = useRecommendationCafes();

  const saved =
    collection.collectionCafes.find(({ place_id }) => place_id === placeId) ??
    bookmark.bookmarkCafes.find(({ id }) => String(id) === placeId) ??
    recommendation.recommendationCafes.find(({ id }) => String(id) === placeId);

  const isListPending =
    collection.isPending || bookmark.isPending || recommendation.isPending;

  const { data, isPending, isError } = useQuery({
    enabled: !saved && !isListPending,
    queryKey: placeQuery.detail(placeId, name),
    queryFn: () => findCafe(placeId, name),
    initialData: () =>
      queryClient
        .getQueriesData<IPlace[]>({ queryKey: placeQuery.lists() })
        .flatMap(([, cafes]) => cafes ?? [])
        .find(cafe => cafe.placeId === placeId),
  });

  return {
    place: saved ? toPlace(placeId, saved) : (data ?? null),
    isPending: !saved && isPending,
    isError: !saved && isError,
  };
}
