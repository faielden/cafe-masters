'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { openCafe } from '@/components/map/mapNavigation';
import { PlaceListSkeleton } from '@/components/map/MapPanelSkeleton';
import PlaceRow from '@/components/map/PlaceRow';
import Button from '@/components/shared/Button';
import StateMessage from '@/components/shared/StateMessage';
import { useMapPlaces } from '@/hooks/kakao-map/useMapPlaces';
import { useAuthStatus } from '@/hooks/ui/useAuthStatus';
import { useCurrentLocation } from '@/hooks/ui/useCurrentLocation';
import { usePathMatcher } from '@/hooks/ui/usePathMatcher';
import { useFilterStore, type TMapLayer } from '@/stores/filter';
import { toPin } from '@/utils/kakao-map/pin';
import { APP_PATHS } from '@/lib/paths';

/** 필터를 하나만 켰을 때의 0건 안내 */
const EMPTY_MESSAGES: Record<TMapLayer, [title: string, description: string]> =
  {
    collection: [
      '아직 모은 카페가 없습니다',
      '카페에서 카드를 뽑으면 지도에 꽂힙니다.',
    ],
    bookmark: [
      '북마크한 카페가 없습니다',
      '카페를 누르고 북마크하면 여기에 모입니다.',
    ],
    recommendation: [
      '추천 카페가 없습니다',
      '새로운 추천을 준비하고 있습니다.',
    ],
  };

function EmptyList() {
  const mapLayers = useFilterStore(state => state.mapLayers);
  const isSignedOut = useAuthStatus() === 'signedOut';

  const layers = (Object.keys(mapLayers) as TMapLayer[]).filter(
    layer => mapLayers[layer],
  );

  if (!layers.length)
    return (
      <StateMessage
        title="켜 둔 필터가 없습니다"
        description="모은 카페, 북마크, 추천 가운데 볼 것을 켜 주세요."
      />
    );

  if (isSignedOut && !mapLayers.recommendation)
    return (
      <StateMessage
        title="로그인하면 볼 수 있습니다"
        description="모은 카페와 북마크는 로그인한 후 지도에 보입니다."
      >
        <Button href={APP_PATHS.SIGNIN} text="로그인" />
      </StateMessage>
    );

  const [title, description] =
    layers.length === 1
      ? EMPTY_MESSAGES[layers[0]]
      : [
          '보여 줄 카페가 없습니다',
          '카페를 모으거나 북마크하면 여기에 모입니다.',
        ];
  return <StateMessage title={title} description={description} />;
}

/** 켜진 필터에 해당하는 카페 목록. 가까운 순이고, 위치를 모르면 이름순입니다 */
export default function MapList() {
  const { places, isPending, isError, refetch } = useMapPlaces();
  const { isMapDetail, detailId } = usePathMatcher();
  const mapLayers = useFilterStore(state => state.mapLayers);
  const isSignedOut = useAuthStatus() === 'signedOut';

  const hasLocation = !!useCurrentLocation().coords;

  const listRef = useRef<HTMLUListElement>(null);
  const pickedId = isMapDetail ? detailId : null;
  const hasList = !isPending && places.length > 0;

  /* 지도에서 핀을 고르면 그 카페의 줄이 보이게 합니다. 주소로 바로 들어왔을 때는 목록이 온 후와,
     위치를 알게 되어 순서가 바뀐 후에도 한 번씩 맞춥니다 */
  useEffect(() => {
    if (pickedId && hasList)
      listRef.current
        ?.querySelector('[aria-current]')
        ?.scrollIntoView({ block: 'nearest' });
  }, [pickedId, hasList, hasLocation]);

  if (isPending) return <PlaceListSkeleton />;

  if (isError && !places.length)
    return (
      <StateMessage
        title="카페를 불러오지 못했습니다"
        description="네트워크 연결을 확인하고 다시 시도해 주세요."
        onRetryAction={refetch}
      />
    );

  if (!places.length) return <EmptyList />;

  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-[22px] pb-3">
      {isError && (
        <p
          role="alert"
          className="flex items-center justify-between text-[15px] font-semibold text-danger"
        >
          일부 목록을 불러오지 못했습니다
          <button
            type="button"
            onClick={refetch}
            className="h-11 cursor-pointer pl-3 underline"
          >
            다시 시도
          </button>
        </p>
      )}
      {isSignedOut && (
        <p className="flex items-center justify-between text-[15px] text-ink-muted">
          로그인하면 모은 카페와 북마크도 보입니다
          <Link
            href={APP_PATHS.SIGNIN}
            className="flex h-11 items-center pl-3 font-semibold text-ink underline"
          >
            로그인
          </Link>
        </p>
      )}
      <ul ref={listRef}>
        {places.map(place => (
          <PlaceRow
            key={place.place.placeId}
            pin={toPin(place, mapLayers)}
            distance={place.distance}
            isPicked={place.place.placeId === pickedId}
            onClick={() => openCafe(place.place)}
          />
        ))}
      </ul>
    </div>
  );
}
