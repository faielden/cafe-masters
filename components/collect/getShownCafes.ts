import type { IPlace } from '@/types/shared/place';

/** 고른 카페 아래에 보여 주는 다른 카페의 수 */
const OTHER_CAFE_COUNT = 5;

/**
 * 수집 탭에 보이는 카페. 왼쪽 화면과 데스크톱 지도의 핀이 함께 씁니다
 * @description 고르지 않았으면 가장 가까운 카페입니다. 지도의 핀에서는 멀리 있는 카페도 고를 수 있습니다.
 * @param cafes 가까운 순으로 정렬한 근처 카페
 */
export const getShownCafes = <TCafe extends IPlace>(
  cafes: TCafe[],
  selectedPlaceId: string | null,
): { cafe: TCafe | null; others: TCafe[] } => {
  const selected = cafes.find(({ placeId }) => placeId === selectedPlaceId);
  const cafe = selected ?? cafes[0] ?? null;

  return {
    cafe,
    others: cafes
      .filter(({ placeId }) => placeId !== cafe?.placeId)
      .slice(0, OTHER_CAFE_COUNT),
  };
};
