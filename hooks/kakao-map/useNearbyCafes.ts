'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { placeQuery } from '@/queries/kakao-map/place';
import type { IPlace } from '@/types/shared/place';
import { getDistanceInMeters, type ICoordinates } from '@/utils/shared/geo';
import { searchNearbyCafes } from '@/utils/kakao-map/places';

const EMPTY: IPlace[] = [];

/**
 * 가까운 순으로 정렬한 근처 카페
 * @param coords 위치를 모르면 null. 그동안은 찾지 않습니다
 */
export function useNearbyCafes(coords: ICoordinates | null) {
  const { data, isPending, fetchStatus, isError, refetch } = useQuery({
    enabled: !!coords,
    queryKey: placeQuery.nearby(coords),
    queryFn: () => searchNearbyCafes(coords!),
    /* 위치를 다시 재는 동안 목록이 비었다가 나타나지 않게 합니다. 거리는 아래에서 지금 위치로 다시 계산합니다 */
    placeholderData: keepPreviousData,
  });

  const cafes = coords
    ? (data ?? EMPTY)
        .map(cafe => ({
          ...cafe,
          distance: getDistanceInMeters(coords, {
            lat: cafe.coordY,
            lng: cafe.coordX,
          }),
        }))
        .toSorted((a, b) => a.distance - b.distance)
    : [];

  return {
    cafes,
    /* 위치를 모를 때는 찾고 있지 않으므로 기다리는 상태가 아닙니다 */
    isPending: isPending && fetchStatus !== 'idle',
    isError,
    refetch,
  };
}
