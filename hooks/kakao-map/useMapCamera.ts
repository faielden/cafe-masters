'use client';

import { useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { useMapPlaces, useOpenedCafe } from '@/hooks/kakao-map/useMapPlaces';
import { useSearchCafes } from '@/hooks/kakao-map/useSearchCafes';
import { useCurrentLocation } from '@/hooks/ui/useCurrentLocation';
import { useIsDesktop } from '@/hooks/ui/useIsDesktop';
import { usePathMatcher } from '@/hooks/ui/usePathMatcher';
import { useMapStore } from '@/stores/map';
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
  /** 첫 번째 곳으로 옮깁니다. 비어 있으면 보여 줄 곳이 없습니다 */
  points: ICoordinates[];
  /**
   * @description picked는 고른 카페라 항상 옮깁니다. loose는 하나라도 이미 보이면 그대로 둡니다.
   * automatic은 처음 자리를 정하는 것이라 사용자가 지도를 움직인 후에는 옮기지 않습니다.
   */
  kind: 'picked' | 'loose' | 'automatic';
  /** 지도 칸의 가운데에서 얼마나 떨어진 곳에 둘지(px) */
  offset?: IKakaoPoint;
}

/** 탭마다 보던 곳. 저장하지 않습니다 */
export interface IMapView {
  /** 마지막으로 정한 곳의 key */
  key: string | null;
  /** 그때 둔 자리 */
  offsetY: number;
  /** 한 번이라도 자리를 정했는지 */
  isPlaced: boolean;
  /** 더는 저절로 옮기지 않습니다 */
  isSettled: boolean;
  /** 마지막으로 옮긴 후 사용자가 지도를 움직였는지 */
  isTouched: boolean;
  center: IKakaoLatLng | null;
  level: number;
}

const createView = (): IMapView => ({
  key: null,
  offsetY: 0,
  isPlaced: false,
  isSettled: false,
  isTouched: false,
  center: null,
  level: DEFAULT_LEVEL,
});

/** 사용자가 지도를 움직였다고 볼 이벤트. click은 확대 막대를 키보드로 누른 것까지 포함합니다 */
const USER_EVENTS = ['pointerdown', 'wheel', 'click'];

/** 패널을 핀의 옆에 둘 수 있는 지도 칸의 폭(px). CafePopup의 min-[870px]:와 같은 곳에서 바뀝니다 */
const POPUP_BESIDE_WIDTH = 480;

/** 데스크톱에서 고른 핀의 자리. 핀과 패널이 함께 가운데에 오게 합니다 */
const getPopupOffset = (map: IKakaoMap): IKakaoPoint => {
  const { clientWidth, clientHeight } = map.getNode();

  return clientWidth >= POPUP_BESIDE_WIDTH
    ? { x: -185, y: 0 }
    : { x: 0, y: clientHeight * -0.27 };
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
  /** 지금 화면에 지도가 보이는지. 휴대폰의 수집 탭과 다른 탭에서는 가려져 있습니다 */
  isVisible: boolean;
  /** 수집 탭에서 직접 고른 카페. 저절로 골라진 가장 가까운 카페는 넘기지 않습니다 */
  collectPlace: IPlace | null;
}

/**
 * 지도가 보여 주는 곳
 * @description 보여 줄 곳을 getTarget 하나가 정하고, 그것이 바뀔 때만 지도를 옮깁니다.
 * @returns '내 위치'를 눌렀을 때 부를 함수
 */
export function useMapCamera({
  map,
  tab,
  isVisible,
  collectPlace,
}: IMapCamera) {
  const isDesktop = useIsDesktop();
  const { isMapSearch, isMapDetail } = usePathMatcher();
  const { status, coords, hasAllowed } = useCurrentLocation();
  const { allPlaces } = useMapPlaces();
  const { cafe, isPending: isCafePending } = useOpenedCafe();
  const keyword = useSearchParams().get('q') ?? '';
  const { cafes: searched } = useSearchCafes(
    isMapSearch ? keyword : '',
    coords,
  );

  const pickCount = useMapStore(state => state.pickCount);
  const coveredHeight = useMapStore(state => state.coveredHeight);

  const viewsRef = useRef({ collect: createView(), map: createView() });

  /** 고른 카페 → 찾은 카페 → 내 위치 → 가장 최근 카드의 카페. 아직 정할 때가 아니면 null입니다 */
  const getTarget = (): ICameraTarget | null => {
    /* 가려진 동안에는 정하지 않습니다. 돌아왔을 때 보던 곳이 그대로여야 합니다 */
    if (!map || !isVisible) return null;

    if (isMapDetail && cafe) {
      /* 휴대폰의 패널이 아직 그려지지 않아 높이를 모릅니다 */
      if (!isDesktop && !coveredHeight.bottom) return null;

      return {
        /* 같은 카페라도 다시 고르면 옮기고, 두 칸으로 바뀌면 패널의 자리가 바뀌므로 다시 맞춥니다 */
        key: `cafe ${cafe.place.placeId} ${pickCount} ${isDesktop}`,
        points: [toCoords(cafe.place)],
        kind: 'picked',
        offset: isDesktop
          ? getPopupOffset(map)
          : { x: 0, y: (coveredHeight.top - coveredHeight.bottom) / 2 },
      };
    }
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
      : { key: 'none', points: [], kind: 'automatic' };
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
    const settle = () => {
      view.isSettled = true;
      view.isTouched = true;
    };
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
    const { key, points, kind, offset } = target;
    const offsetY = offset?.y ?? 0;

    const isSame = view.key === key;
    /* 내용이 늦게 와서 패널의 높이가 바뀌면 핀의 자리를 다시 맞춥니다. 그사이 지도를 움직였으면 그대로 둡니다 */
    const isDone = isSame && (view.offsetY === offsetY || view.isTouched);
    view.key = key;
    view.offsetY = offsetY;
    if (isDone || !points.length) return;

    const isKept =
      kind === 'automatic'
        ? view.isSettled
        : kind === 'loose' && points.some(point => isInView(map, point));

    const isFirst = !view.isPlaced && !view.isSettled;
    /* 최근 카드는 내 위치를 알기 전까지만 보여 주는 자리입니다 */
    if (key !== 'card') view.isSettled = true;
    if (isKept) return;

    view.isPlaced = true;
    view.isTouched = false;

    if (kind === 'picked')
      moveMap(map, points[0], {
        offset,
        level: isFirst ? OPENED_LEVEL : undefined,
        isInstant: isFirst,
      });
    else if (kind === 'loose') moveMap(map, points[0]);
    else
      moveMap(map, points[0], {
        level: tab === 'collect' && coords ? COLLECT_LEVEL : DEFAULT_LEVEL,
        isInstant: true,
      });
  }, [map, tab, target, coords]);

  return (location: ICoordinates) => {
    if (!map) return;

    const view = viewsRef.current[tab];
    view.isSettled = true;
    view.isTouched = true;
    moveMap(map, location, {
      level: tab === 'collect' ? COLLECT_LEVEL : undefined,
    });
  };
}
