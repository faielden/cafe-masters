'use client';

import { useSearchParams } from 'next/navigation';
import { openCafe } from '@/components/map/cafeNavigation';
import { useMapPins } from '@/hooks/kakao-map/useMapPins';
import { useMapPlaces, useOpenedCafe } from '@/hooks/kakao-map/useMapPlaces';
import { useSearchCafes } from '@/hooks/kakao-map/useSearchCafes';
import { useCurrentLocation } from '@/hooks/ui/useCurrentLocation';
import { usePathMatcher } from '@/hooks/ui/usePathMatcher';
import { useFilterStore } from '@/stores/filter';
import { comparePins, toBlankPin, toPin } from '@/utils/kakao-map/pin';
import type { IKakaoMap } from '@/utils/kakao-map/view';
import '@/app/card-styles.css';

/** 지도 탭의 핀. 이름으로 찾는 동안에는 찾은 카페를 보여 줍니다 */
export default function MapPins({ map }: { map: IKakaoMap }) {
  const { isMapSearch } = usePathMatcher();
  const keyword = useSearchParams().get('q') ?? '';
  const { coords } = useCurrentLocation();
  const mapLayers = useFilterStore(state => state.mapLayers);

  const { places, allPlaces } = useMapPlaces();
  const { cafe } = useOpenedCafe();
  const { cafes: searched } = useSearchCafes(
    isMapSearch ? keyword : '',
    coords,
  );

  const pickedId = cafe?.place.placeId ?? null;

  const getPins = () => {
    if (isMapSearch)
      return searched.map(place => {
        const saved = allPlaces.find(
          ({ place: { placeId } }) => placeId === place.placeId,
        );
        return saved ? toPin(saved) : toBlankPin(place);
      });

    const pins = places.map(place => toPin(place, mapLayers));
    /* 고른 카페는 필터에서 빠졌거나 내 목록에 없어도 보여 줍니다 */
    return !cafe || pins.some(({ place }) => place.placeId === pickedId)
      ? pins
      : [...pins, toPin(cafe)];
  };

  useMapPins({
    map,
    pins: getPins().toSorted(comparePins),
    pickedId,
    onPickAction: ({ place }) => openCafe(place),
  });

  return null;
}
