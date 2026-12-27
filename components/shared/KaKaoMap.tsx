'use client';

import { useEffect, useRef, useState } from 'react';
import CafePanel from '@/components/map/CafePanel';
import CafePopup from '@/components/map/CafePopup';
import CollectPins from '@/components/map/CollectPins';
import LocateButton from '@/components/map/LocateButton';
import { returnToMap } from '@/components/map/mapNavigation';
import MapPins from '@/components/map/MapPins';
import MyLocationDot from '@/components/map/MyLocationDot';
import StateMessage from '@/components/shared/StateMessage';
import {
  DEFAULT_LEVEL,
  useMapCamera,
  type TMapTab,
} from '@/hooks/kakao-map/useMapCamera';
import { useOpenedCafe } from '@/hooks/kakao-map/useMapPlaces';
import { useNearbyCafes } from '@/hooks/kakao-map/useNearbyCafes';
import { useCurrentLocation } from '@/hooks/ui/useCurrentLocation';
import { useIsDesktop } from '@/hooks/ui/useIsDesktop';
import { useOverlay } from '@/hooks/ui/useOverlay';
import { usePathMatcher } from '@/hooks/ui/usePathMatcher';
import { useCollectStore } from '@/stores/collect';
import { CONSOLE_ERROR } from '@/utils/constants/messages';
import { loadKakaoMaps } from '@/utils/kakao-map/loader';
import { toLatLng, type IKakaoMap } from '@/utils/kakao-map/view';

/** 위치를 모를 때 처음 보이는 곳. 성수 */
const DEFAULT_CENTER = { lat: 37.54715716085294, lng: 127.04663357436208 };

/**
 * 카카오 지도
 * @description 셸이 처음 보일 때 한 번 만들고 그 후에는 가리기만 합니다. 탭을 오가도 위치와 확대가 유지됩니다.
 * 지도 탭에서는 모은 카페·북마크·추천을, 데스크톱의 수집 탭에서는 근처 카페를 보여 줍니다.
 */
export default function KaKaoMap() {
  const containerRef = useRef<HTMLElement>(null);
  const [map, setMap] = useState<IKakaoMap | null>(null);
  const [isFailed, setIsFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const isDesktop = useIsDesktop();
  const { isCollect, isMap, isMapSearch, isMapDetail } = usePathMatcher();
  const { overlay, closeOverlay } = useOverlay();
  const { coords } = useCurrentLocation();
  const { cafe } = useOpenedCafe();

  /* 지도가 가려진 화면에서는 마지막으로 보던 탭의 핀과 자리를 그대로 둡니다 */
  const visibleTab: TMapTab | null = isMap
    ? 'map'
    : isCollect && isDesktop
      ? 'collect'
      : null;
  const [tab, setTab] = useState<TMapTab>(visibleTab ?? 'map');
  if (visibleTab && visibleTab !== tab) setTab(visibleTab);

  const { cafes: nearbyCafes } = useNearbyCafes(
    tab === 'collect' ? coords : null,
  );
  const selectedPlaceId = useCollectStore(state => state.selectedPlaceId);
  const collectPlace =
    nearbyCafes.find(({ placeId }) => placeId === selectedPlaceId) ?? null;

  const moveToLocation = useMapCamera({
    map,
    tab,
    isVisible: !!visibleTab,
    collectPlace,
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let isCancelled = false;
    let created: IKakaoMap | null = null;

    /* 창 크기나 두 칸 전환으로 지도의 크기가 바뀌면 보던 곳을 가운데에 두고 다시 맞춥니다 */
    const observer = new ResizeObserver(() => {
      if (!created) return;
      const center = created.getCenter();
      created.relayout();
      created.setCenter(center);
    });

    loadKakaoMaps()
      .then(maps => {
        if (isCancelled) return;

        created = new maps.Map(container, {
          center: toLatLng(DEFAULT_CENTER),
          level: DEFAULT_LEVEL,
        });
        observer.observe(container);
        setMap(created);
      })
      .catch(error => {
        console.error(CONSOLE_ERROR.LOAD_KAKAO_MAP, error);
        if (!isCancelled) setIsFailed(true);
      });

    return () => {
      isCancelled = true;
      observer.disconnect();
    };
  }, [attempt]);

  /* 휴대폰은 두 손가락으로 확대합니다. 막대를 두면 찾기 칸과 겹칩니다 */
  useEffect(() => {
    if (!map || !isDesktop) return;

    const { ZoomControl, ControlPosition } = window.kakao.maps;
    const control = new ZoomControl();
    map.addControl(control, ControlPosition.RIGHT);
    return () => map.removeControl(control);
  }, [map, isDesktop]);

  /* 지도의 빈 곳을 누르면 열어 둔 패널이나 목록을 닫습니다. 지도를 끈 것은 click으로 오지 않습니다 */
  useEffect(() => {
    if (!map) return;

    const { event } = window.kakao.maps;
    const close = isMapDetail ? returnToMap : closeOverlay;
    event.addListener(map, 'click', close);
    return () => event.removeListener(map, 'click', close);
  }, [map, isMapDetail, closeOverlay]);

  const handleRetry = () => {
    setIsFailed(false);
    setAttempt(prev => prev + 1);
  };

  const isPanelOpen = isDesktop && isMapDetail;
  /* 휴대폰에서는 패널과 목록이 이 버튼을 가립니다 */
  const hasLocateButton =
    map && (isDesktop || !(isMapDetail || isMapSearch || overlay === 'places'));

  return (
    <div className="relative size-full bg-pocket">
      <figure
        ref={containerRef}
        id="map"
        aria-label="카카오 지도"
        className="size-full"
      />

      {map && coords && <MyLocationDot map={map} coords={coords} />}
      {map && tab === 'map' && <MapPins map={map} />}
      {map && tab === 'collect' && <CollectPins map={map} />}

      {hasLocateButton && <LocateButton onLocatedAction={moveToLocation} />}

      {isFailed && (
        <div className="absolute inset-0 z-10 flex items-center bg-ground">
          <StateMessage
            title="지도를 불러오지 못했습니다"
            description="네트워크 연결을 확인하고 다시 시도해 주세요."
            onRetryAction={handleRetry}
          />
        </div>
      )}

      {/* 자리를 아는 카페는 핀 옆에, 찾는 중이거나 지도가 없으면 지도 칸 위에 띄웁니다 */}
      {isPanelOpen &&
        (map && cafe ? (
          <CafePopup map={map} place={cafe.place} />
        ) : (
          <div className="absolute bottom-6 left-1/2 z-20 w-[350px] -translate-x-1/2 rounded-[18px] bg-panel shadow-[0_14px_40px_rgba(28,34,51,.3)]">
            <CafePanel />
          </div>
        ))}
    </div>
  );
}
