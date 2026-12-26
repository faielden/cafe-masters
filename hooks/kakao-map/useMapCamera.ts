'use client';

import { useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { useMapPlaces, useOpenedCafe } from '@/hooks/kakao-map/useMapPlaces';
import { useSearchCafes } from '@/hooks/kakao-map/useSearchCafes';
import { useCurrentLocation } from '@/hooks/ui/useCurrentLocation';
import { useIsDesktop } from '@/hooks/ui/useIsDesktop';
import { usePathMatcher } from '@/hooks/ui/usePathMatcher';
import type { IPlace } from '@/types/shared/place';
import { getCardDate } from '@/utils/shared/card';
import type { ICoordinates } from '@/utils/shared/geo';
import {
  isInView,
  moveMap,
  type IKakaoLatLng,
  type IKakaoMap,
  type IKakaoPoint,
} from '@/utils/kakao-map/view';

/** 지도를 함께 쓰는 두 탭 */
export type TMapTab = 'collect' | 'map';

export const DEFAULT_LEVEL = 7;
/** 수집할 수 있는 200m 원이 화면에 꽉 차는 단계 */
const COLLECT_LEVEL = 3;
/** 카페 주소로 바로 들어왔을 때. 주변 골목이 보입니다 */
const OPENED_LEVEL = 4;

/** 지도가 보여 줄 곳 */
export interface ICameraTarget {
  /** 같은 key로는 한 번만 옮깁니다 */
  key: string;
  /** 첫 번째 곳으로 옮깁니다 */
  points: ICoordinates[];
  /**
   * @description picked는 고른 카페라 항상 옮깁니다. loose는 하나라도 이미 보이면 그대로 둡니다.
   * automatic은 처음 자리를 정하는 것이라 사용자가 지도를 움직인 후에는 옮기지 않습니다.
   */
  kind: 'picked' | 'loose' | 'automatic';
}

/** 탭마다 보던 곳. 저장하지 않습니다 */
export interface IMapView {
  /** 마지막으로 옮긴 곳의 key. 아직 자리를 정하지 않았으면 null */
  key: string | null;
  /** 더는 저절로 옮기지 않습니다 */
  isSettled: boolean;
  center: IKakaoLatLng | null;
  level: number;
}

const createView = (): IMapView => ({
  key: null,
  isSettled: false,
  center: null,
  level: DEFAULT_LEVEL,
});

/** 사용자가 지도를 움직였다고 볼 이벤트. click은 확대 막대를 키보드로 누른 것까지 포함합니다 */
const USER_EVENTS = ['pointerdown', 'wheel', 'click'];

/** 패널을 핀의 옆에 둘 수 있는 지도 칸의 폭(px). CafePopup의 min-[870px]:와 같은 곳에서 바뀝니다 */
const POPUP_BESIDE_WIDTH = 480;

/** 고른 핀의 자리. 핀과 패널이 함께 보이도록 가운데에서 얼마나 옮길지입니다 */
const getPickedOffset = (map: IKakaoMap, isDesktop: boolean): IKakaoPoint => {
  const { clientWidth, clientHeight } = map.getNode();

  if (!isDesktop) return { x: 0, y: clientHeight * -0.17 };
  if (clientWidth >= POPUP_BESIDE_WIDTH) return { x: -185, y: 0 };
  return { x: 0, y: clientHeight * -0.27 };
};

const toCoords = ({
  coordX,
  coordY,
}: Pick<IPlace, 'coordX' | 'coordY'>): ICoordinates => ({
  lat: coordY,
  lng: coordX,
});

export interface IMapCamera {
  map: IKakaoMap | null;
  tab: TMapTab;
  /** 수집 탭에서 직접 고른 카페. 저절로 골라진 가장 가까운 카페는 넘기지 않습니다 */
  collectPlace: IPlace | null;
}

/**
 * 지도가 보여 주는 곳
 * @description 보여 줄 곳을 getTarget 하나가 정하고, 그것이 바뀔 때만 지도를 옮깁니다.
 * @returns '내 위치'를 눌렀을 때 부를 함수
 */
export function useMapCamera({ map, tab, collectPlace }: IMapCamera) {
  const isDesktop = useIsDesktop();
  const { isCollect, isMap, isMapSearch, isMapDetail } = usePathMatcher();
  const { status, coords, hasAllowed } = useCurrentLocation();
  const { allPlaces } = useMapPlaces();
  const { cafe, isPending: isCafePending } = useOpenedCafe();
  const keyword = useSearchParams().get('q') ?? '';
  const { cafes: searched } = useSearchCafes(
    isMapSearch ? keyword : '',
    coords,
  );

  const viewsRef = useRef({ collect: createView(), map: createView() });

  /** 고른 카페 → 찾은 카페 → 내 위치 → 가장 최근 카드의 카페. 정할 수 없으면 null이고 지도는 그대로입니다 */
  const getTarget = (): ICameraTarget | null => {
    /* 지도가 가려진 동안에는 정하지 않습니다. 돌아왔을 때 보던 곳이 그대로여야 합니다 */
    if (!isMap && !isCollect) return null;

    if (isMapDetail && cafe)
      return {
        /* 두 칸으로 바뀌면 패널의 자리도 바뀌므로 다시 맞춥니다 */
        key: `cafe ${cafe.place.placeId} ${isDesktop}`,
        points: [toCoords(cafe.place)],
        kind: 'picked',
      };
    if (isMapDetail && isCafePending) return null;

    if (isMapSearch && isDesktop && searched.length)
      return {
        key: `search ${keyword}`,
        points: searched.map(toCoords),
        kind: 'loose',
      };
    if (tab === 'collect' && collectPlace)
      return {
        key: `collect ${collectPlace.placeId}`,
        points: [toCoords(collectPlace)],
        kind: 'loose',
      };

    if (coords) return { key: 'location', points: [coords], kind: 'automatic' };
    /* 곧 내 위치를 알게 되면 최근 카드에 들렀다 가지 않습니다 */
    if (hasAllowed && (status === 'idle' || status === 'locating')) return null;

    const [latestCard] = allPlaces
      .flatMap(({ cards }) => cards.slice(0, 1))
      .toSorted((a, b) => getCardDate(b).localeCompare(getCardDate(a)));
    return latestCard
      ? { key: 'card', points: [toCoords(latestCard)], kind: 'automatic' }
      : null;
  };
  const target = getTarget();

  /* 탭을 바꾸면 그 탭에서 보던 곳으로 돌아갑니다. 옮기는 effect보다 먼저 돌아야 합니다 */
  useEffect(() => {
    if (!map) return;

    const view = viewsRef.current[tab];
    if (view.center) {
      map.setLevel(view.level);
      map.setCenter(view.center);
    }

    const node = map.getNode();
    const settle = () => (view.isSettled = true);
    USER_EVENTS.forEach(type =>
      node.addEventListener(type, settle, { capture: true, passive: true }),
    );

    return () => {
      USER_EVENTS.forEach(type =>
        node.removeEventListener(type, settle, { capture: true }),
      );
      view.center = map.getCenter();
      view.level = map.getLevel();
    };
  }, [map, tab]);

  useEffect(() => {
    if (!map || !target) return;

    const view = viewsRef.current[tab];
    const { key, points, kind } = target;
    if (view.key === key) return;

    const isFirst = view.key === null;
    const isKept =
      kind === 'automatic'
        ? view.isSettled
        : kind === 'loose' && points.some(point => isInView(map, point));

    view.key = key;
    /* 최근 카드는 내 위치를 알기 전까지만 보여 주는 자리입니다 */
    view.isSettled ||= key !== 'card';
    if (isKept) return;

    if (kind === 'picked')
      moveMap(map, points[0], {
        offset: getPickedOffset(map, isDesktop),
        level: isFirst ? OPENED_LEVEL : undefined,
        isInstant: isFirst,
      });
    else if (kind === 'loose') moveMap(map, points[0]);
    else
      moveMap(map, points[0], {
        level: tab === 'collect' && coords ? COLLECT_LEVEL : DEFAULT_LEVEL,
        isInstant: true,
      });
  }, [map, tab, target, coords, isDesktop]);

  return (location: ICoordinates) => {
    if (!map) return;
    viewsRef.current[tab].isSettled = true;
    moveMap(map, location, {
      level: tab === 'collect' ? COLLECT_LEVEL : undefined,
    });
  };
}
