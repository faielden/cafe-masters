import type { ICoordinates } from '@/utils/shared/geo';

/** 소수점 넷째 자리는 약 10m입니다. 위치가 조금 흔들릴 때마다 다시 검색하지 않습니다 */
const roundCoords = (coords: ICoordinates | null) =>
  coords && [Number(coords.lat.toFixed(4)), Number(coords.lng.toFixed(4))];

export const placeQuery = {
  /** 검색 결과 전체. 값은 모두 IPlace[]입니다 */
  lists: () => ['place', 'list'],
  nearby: (coords: ICoordinates | null) => [
    ...placeQuery.lists(),
    'nearby',
    roundCoords(coords),
  ],
  search: (keyword: string, coords: ICoordinates | null) => [
    ...placeQuery.lists(),
    'search',
    keyword,
    roundCoords(coords),
  ],
  /** 이름으로 찾으므로 이름이 다르면 결과도 다릅니다 */
  detail: (placeId: string, name: string) => ['place', 'detail', placeId, name],
} as const;
