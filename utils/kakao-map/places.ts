import type { IPlace } from '@/types/shared/place';
import type { ICoordinates } from '@/utils/shared/geo';
import { loadKakaoMaps } from '@/utils/kakao-map/loader';

/** 카카오의 장소 분류 가운데 카페 */
const CAFE_CATEGORY = 'CE7';

/** 근처로 보는 거리 (m). 카카오가 받는 가장 큰 값입니다 */
const NEARBY_RADIUS_M = 20_000;

/** 카카오 검색 결과 가운데 쓰는 값. 좌표도 글자로 옵니다 */
export interface IKakaoPlace {
  id: string;
  place_name: string;
  address_name: string;
  road_address_name: string;
  x: string;
  y: string;
}

type TSearchCallback = (
  places: IKakaoPlace[],
  status: string,
  pagination: { hasNextPage: boolean; nextPage: () => void },
) => void;

const toPlace = (place: IKakaoPlace): IPlace => ({
  placeId: place.id,
  name: place.place_name,
  address: place.road_address_name || place.address_name,
  coordX: Number(place.x),
  coordY: Number(place.y),
});

/**
 * 검색 한 번을 끝까지 받습니다. 15곳씩, 모두 45곳까지입니다
 * @param run 카카오의 검색 함수를 부르는 곳. callback을 그대로 넘깁니다
 */
const searchAll = async (
  /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
  run: (services: any, places: any, callback: TSearchCallback) => void,
): Promise<IPlace[]> => {
  const { services } = await loadKakaoMaps();

  return new Promise((resolve, reject) => {
    const found: IPlace[] = [];

    run(services, new services.Places(), (places, status, pagination) => {
      if (status === services.Status.ZERO_RESULT) return resolve(found);
      /* 오류일 때는 상태가 첫 번째 인자로 와서 status가 비어 있습니다 */
      if (status !== services.Status.OK)
        return reject(new Error('카카오 장소 검색에 실패했습니다.'));

      found.push(...places.map(toPlace));
      if (pagination.hasNextPage) pagination.nextPage();
      else resolve(found);
    });
  });
};

/** 거리순으로 20km 안을 찾는 조건 */
/* eslint-disable-next-line @typescript-eslint/no-explicit-any */
const getNearbyOptions = (services: any, { lat, lng }: ICoordinates) => ({
  x: lng,
  y: lat,
  radius: NEARBY_RADIUS_M,
  sort: services.SortBy.DISTANCE,
});

/** 가까운 카페. 20km 안에서 가까운 45곳까지입니다 */
export const searchNearbyCafes = (coords: ICoordinates): Promise<IPlace[]> =>
  searchAll((services, places, callback) =>
    places.categorySearch(
      CAFE_CATEGORY,
      callback,
      getNearbyOptions(services, coords),
    ),
  );

const searchByName = (
  keyword: string,
  coords: ICoordinates | null,
): Promise<IPlace[]> =>
  searchAll((services, places, callback) =>
    places.keywordSearch(keyword, callback, {
      category_group_code: CAFE_CATEGORY,
      ...(coords && getNearbyOptions(services, coords)),
    }),
  );

/**
 * 이름으로 찾은 카페
 * @description 전체 검색은 45곳까지라 지점이 많은 이름에서는 가까운 곳이 빠질 수 있습니다.
 * 위치를 알면 20km 안을 따로 찾아 앞에 더합니다.
 */
export const searchCafesByName = async (
  keyword: string,
  coords: ICoordinates | null,
): Promise<IPlace[]> => {
  const [nearby, everywhere] = await Promise.all([
    coords ? searchByName(keyword, coords) : [],
    searchByName(keyword, null),
  ]);
  const nearbyIds = new Set(nearby.map(({ placeId }) => placeId));

  return [
    ...nearby,
    ...everywhere.filter(({ placeId }) => !nearbyIds.has(placeId)),
  ];
};

/** 장소 ID로는 찾을 수 없어 이름으로 찾은 후 ID가 같은 곳을 고릅니다 */
export const findCafe = async (
  placeId: string,
  name: string,
): Promise<IPlace | null> => {
  if (!name) return null;

  const cafes = await searchByName(name, null);
  return cafes.find(cafe => cafe.placeId === placeId) ?? null;
};
