'use client';

import { useQuery } from '@tanstack/react-query';
import { placeQuery } from '@/queries/kakao-map/place';
import type { IPlace } from '@/types/shared/place';
import { getDistanceInMeters, type ICoordinates } from '@/utils/shared/geo';
import { searchCafesByName } from '@/utils/kakao-map/places';

const EMPTY: IPlace[] = [];

/**
 * 이름으로 찾은 카페. 위치를 알면 가까운 순, 모르면 카카오의 정확도순입니다
 * @param keyword 비어 있으면 찾지 않습니다
 * @param coords 위치를 모르면 null. 거리도 null입니다
 */
export function useSearchCafes(keyword: string, coords: ICoordinates | null) {
  const trimmed = keyword.trim();
  const { data, isPending, fetchStatus, isError, refetch } = useQuery({
    enabled: !!trimmed,
    queryKey: placeQuery.search(trimmed, coords),
    queryFn: () => searchCafesByName(trimmed, coords),
  });

  const cafes = (data ?? EMPTY).map(cafe => ({
    ...cafe,
    distance:
      coords &&
      getDistanceInMeters(coords, { lat: cafe.coordY, lng: cafe.coordX }),
  }));

  return {
    cafes: coords
      ? cafes.toSorted((a, b) => (a.distance ?? 0) - (b.distance ?? 0))
      : cafes,
    isPending: isPending && fetchStatus !== 'idle',
    isError,
    refetch,
  };
}
