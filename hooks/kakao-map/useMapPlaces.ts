'use client';

import { useEffect, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { usePlace } from '@/hooks/kakao-map/usePlace';
import { useBookmarkCafes } from '@/hooks/supabase/bookmark';
import { useCollectionCafes } from '@/hooks/supabase/collection';
import { useRecommendationCafes } from '@/hooks/supabase/recommendation';
import { useAuthStatus } from '@/hooks/ui/useAuthStatus';
import { useCurrentLocation } from '@/hooks/ui/useCurrentLocation';
import { usePathMatcher } from '@/hooks/ui/usePathMatcher';
import { placeQuery } from '@/queries/kakao-map/place';
import { useFilterStore, type TMapLayer } from '@/stores/filter';
import type { IPlace } from '@/types/shared/place';
import type { ISupabaseBookmarkCafe } from '@/types/supabase/bookmark';
import type { ISupabaseCollectionCafe } from '@/types/supabase/collection';
import type { ISupabaseRecommendationCafe } from '@/types/supabase/recommendation';
import { getCardDate } from '@/utils/shared/card';
import { getDistanceInMeters, type ICoordinates } from '@/utils/shared/geo';

export interface IMapPlace {
  place: IPlace;
  /** 이 카페에서 모은 카드. 최근 것이 먼저입니다 */
  cards: ISupabaseCollectionCafe[];
  isBookmarked: boolean;
  isRecommended: boolean;
  /** 추천할 때 고른 분위기 */
  categories: string[];
  /** 위치를 모르면 null */
  distance: number | null;
}

type TSavedCafe = Omit<IPlace, 'placeId'>;

const measureDistance = (
  coords: ICoordinates | null,
  { coordX, coordY }: IPlace,
): number | null =>
  coords && getDistanceInMeters(coords, { lat: coordY, lng: coordX });

const createMapPlace = (
  place: IPlace,
  coords: ICoordinates | null,
): IMapPlace => ({
  place,
  cards: [],
  isBookmarked: false,
  isRecommended: false,
  categories: [],
  distance: measureDistance(coords, place),
});

/** 세 목록을 장소 ID로 합치고 가까운 순으로 정렬합니다. 위치를 모르면 이름순입니다 */
const mergePlaces = (
  collectionCafes: ISupabaseCollectionCafe[],
  bookmarkCafes: ISupabaseBookmarkCafe[],
  recommendationCafes: ISupabaseRecommendationCafe[],
  coords: ICoordinates | null,
): IMapPlace[] => {
  const merged = new Map<string, IMapPlace>();

  const getPlace = (
    placeId: string,
    { name, address, coordX, coordY }: TSavedCafe,
  ): IMapPlace => {
    const found =
      merged.get(placeId) ??
      createMapPlace({ placeId, name, address, coordX, coordY }, coords);
    merged.set(placeId, found);
    return found;
  };

  collectionCafes
    .toSorted((a, b) => getCardDate(b).localeCompare(getCardDate(a)))
    .forEach(card => getPlace(card.place_id, card).cards.push(card));
  bookmarkCafes.forEach(
    cafe => (getPlace(String(cafe.id), cafe).isBookmarked = true),
  );
  recommendationCafes.forEach(cafe =>
    Object.assign(getPlace(String(cafe.id), cafe), {
      isRecommended: true,
      categories: cafe.categories,
    }),
  );

  return [...merged.values()].sort((a, b) =>
    a.distance !== null && b.distance !== null
      ? a.distance - b.distance
      : a.place.name.localeCompare(b.place.name, 'ko'),
  );
};

export const isInLayer = (
  { cards, isBookmarked, isRecommended }: IMapPlace,
  layer: TMapLayer,
): boolean =>
  ({
    collection: cards.length > 0,
    bookmark: isBookmarked,
    recommendation: isRecommended,
  })[layer];

const LAYERS: TMapLayer[] = ['collection', 'bookmark', 'recommendation'];

/**
 * 모은 카페·북마크·추천을 합친 목록
 * @description places는 켜진 필터에 하나라도 해당하는 곳, allPlaces는 필터와 상관없이 전부입니다.
 * 지도의 핀을 그리는 effect가 두 목록에 기대므로 참조를 유지합니다.
 */
export function useMapPlaces() {
  const collection = useCollectionCafes();
  const bookmark = useBookmarkCafes();
  const recommendation = useRecommendationCafes();
  const authStatus = useAuthStatus();
  const { coords } = useCurrentLocation();
  const mapLayers = useFilterStore(state => state.mapLayers);

  const { collectionCafes } = collection;
  const { bookmarkCafes } = bookmark;
  const { recommendationCafes } = recommendation;

  const allPlaces = useMemo(
    () =>
      mergePlaces(collectionCafes, bookmarkCafes, recommendationCafes, coords),
    [collectionCafes, bookmarkCafes, recommendationCafes, coords],
  );
  const places = useMemo(
    () =>
      allPlaces.filter(place =>
        LAYERS.some(layer => mapLayers[layer] && isInLayer(place, layer)),
      ),
    [allPlaces, mapLayers],
  );

  const queries = [collection, bookmark, recommendation];
  const countLayer = (layer: TMapLayer): number =>
    allPlaces.filter(place => isInLayer(place, layer)).length;

  return {
    places,
    allPlaces,
    /** 카드 수가 아니라 카페 수입니다 */
    counts: {
      collection: countLayer('collection'),
      bookmark: countLayer('bookmark'),
      recommendation: countLayer('recommendation'),
    },
    /* 로그인을 확인하기 전에는 내 목록이 빈 채로 옵니다 */
    isPending:
      authStatus === 'checking' || queries.some(({ isPending }) => isPending),
    isError: queries.some(({ isError }) => isError),
    refetch: () =>
      queries.forEach(({ isError, refetch }) => isError && void refetch()),
  };
}

/**
 * 패널에 보이는 카페. 주소의 장소 ID와 ?name=에서 읽습니다
 * @description 내 목록에 없는 카페는 카드와 북마크가 비어 있습니다. 끝까지 찾지 못하면 cafe가 null이고
 * isPending이 false입니다.
 */
export function useOpenedCafe() {
  const queryClient = useQueryClient();
  const { isMapDetail, detailId } = usePathMatcher();
  const placeId = isMapDetail && detailId ? detailId : '';
  const name = useSearchParams().get('name') ?? '';

  const { place, isPending, isError } = usePlace(placeId, name);
  const list = useMapPlaces();
  const { coords } = useCurrentLocation();

  const saved = list.allPlaces.find(({ place }) => place.placeId === placeId);
  const found = placeId && place ? createMapPlace(place, coords) : null;

  /* 북마크를 끄면 내 목록에서 빠집니다. 연 채로 다시 찾지 않도록 아는 정보를 찾은 결과로 넣어 둡니다.
     이름이 없는 옛 주소에서는 다시 찾을 수도 없습니다 */
  const savedPlace = saved?.place;
  useEffect(() => {
    if (savedPlace)
      queryClient.setQueryData<IPlace | null>(
        placeQuery.detail(placeId, name),
        previous => previous ?? savedPlace,
      );
  }, [queryClient, placeId, name, savedPlace]);

  return {
    cafe: saved ?? found,
    /* 옛 주소에는 이름이 없어 내 목록에서만 찾을 수 있습니다. 목록을 받지 못했으면 없다고 하지 않습니다 */
    isPending: isPending || list.isPending,
    isError: isError || list.isError,
    refetch: () => {
      list.refetch();
      void queryClient.refetchQueries({
        queryKey: placeQuery.detail(placeId, name),
      });
    },
  };
}
