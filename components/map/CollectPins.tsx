'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { getShownCafes } from '@/components/collect/getShownCafes';
import { useMapPins } from '@/hooks/kakao-map/useMapPins';
import { useMapPlaces } from '@/hooks/kakao-map/useMapPlaces';
import { useNearbyCafes } from '@/hooks/kakao-map/useNearbyCafes';
import { useCurrentLocation } from '@/hooks/ui/useCurrentLocation';
import { APP_PATHS } from '@/lib/paths';
import { useCollectStore } from '@/stores/collect';
import {
  comparePins,
  toBlankPin,
  toPin,
  type IPin,
} from '@/utils/kakao-map/pin';
import {
  toLatLng,
  type IKakaoMap,
  type IKakaoOverlay,
} from '@/utils/kakao-map/view';
import { COLLECT_RADIUS_M, type ICoordinates } from '@/utils/shared/geo';
import '@/app/card-styles.css';

/** 위도 1도의 길이(m) */
const METERS_PER_LATITUDE = 111_320;

export interface ICollectRange {
  map: IKakaoMap;
  coords: ICoordinates;
}

/** 내 위치에서 수집할 수 있는 범위의 원과 안내 글 */
function CollectRange({ map, coords }: ICollectRange) {
  const rangeRef = useRef<{ circle: IKakaoOverlay; note: IKakaoOverlay }>(null);

  useEffect(() => {
    const center = toLatLng(coords);
    const bottom = toLatLng({
      lat: coords.lat - COLLECT_RADIUS_M / METERS_PER_LATITUDE,
      lng: coords.lng,
    });
    if (rangeRef.current) {
      rangeRef.current.circle.setPosition(center);
      rangeRef.current.note.setPosition(bottom);
      return;
    }

    const { Circle, CustomOverlay } = window.kakao.maps;
    const note = document.createElement('p');
    note.className = 'map-note';
    note.textContent = `${COLLECT_RADIUS_M}m 안에서 수집할 수 있습니다`;

    rangeRef.current = {
      circle: new Circle({
        map,
        center,
        radius: COLLECT_RADIUS_M,
        strokeWeight: 2.5,
        strokeColor: '#1c2233',
        strokeOpacity: 1,
        strokeStyle: 'shortdash',
        fillColor: '#1c2233',
        fillOpacity: 0.07,
      }),
      note: new CustomOverlay({
        map,
        position: bottom,
        content: note,
        xAnchor: 0,
        yAnchor: 0,
        zIndex: 3,
      }),
    };
  }, [map, coords]);

  useEffect(
    () => () => {
      rangeRef.current?.circle.setMap(null);
      rangeRef.current?.note.setMap(null);
      rangeRef.current = null;
    },
    [map],
  );

  return null;
}

/** 데스크톱 수집 탭의 지도. 내 위치에서 수집할 수 있는 범위와 왼쪽에 보이는 카페, 모은 카페를 보여 줍니다 */
export default function CollectPins({ map }: { map: IKakaoMap }) {
  const router = useRouter();
  const { coords } = useCurrentLocation();
  const { cafes } = useNearbyCafes(coords);
  const { allPlaces } = useMapPlaces();
  const selectedPlaceId = useCollectStore(state => state.selectedPlaceId);
  const setSelectedPlaceId = useCollectStore(state => state.setSelectedPlaceId);

  const isNearby = (id: string) => cafes.some(({ placeId }) => placeId === id);

  /* 근처 목록에 없는 카페는 왼쪽에서 고를 수 없으므로 지도 탭의 패널로 엽니다. 서버를 기다리지 않게 미리 받습니다 */
  const getPanelPath = ({ place }: IPin) =>
    APP_PATHS.MAP_DETAIL(place.placeId, place.name);
  const handlePick = (pin: IPin) =>
    isNearby(pin.place.placeId)
      ? setSelectedPlaceId(pin.place.placeId)
      : router.push(getPanelPath(pin));
  const handlePreview = (pin: IPin) => {
    if (!isNearby(pin.place.placeId)) router.prefetch(getPanelPath(pin));
  };

  const { cafe: picked, others } = getShownCafes(cafes, selectedPlaceId);

  const collected = allPlaces.filter(({ cards }) => cards.length > 0);
  const collectedIds = new Set(collected.map(({ place }) => place.placeId));
  const pins = [
    ...collected.map(place => toPin(place)),
    ...[...(picked ? [picked] : []), ...others]
      .filter(({ placeId }) => !collectedIds.has(placeId))
      .map(toBlankPin),
  ].toSorted(comparePins);

  useMapPins({
    map,
    pins,
    pickedId: picked?.placeId ?? null,
    onPickAction: handlePick,
    onPreviewAction: handlePreview,
  });

  return coords && <CollectRange map={map} coords={coords} />;
}
