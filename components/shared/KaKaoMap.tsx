'use client';

import { useEffect, useRef, useState } from 'react';
import StateMessage from '@/components/shared/StateMessage';
import { useCurrentLocation } from '@/hooks/ui/useCurrentLocation';
import { CONSOLE_ERROR } from '@/utils/constants/messages';
import { loadKakaoMaps } from '@/utils/kakao-map/loader';

/** 위치를 모를 때 처음 보이는 곳. 성수 */
const DEFAULT_CENTER = { lat: 37.54715716085294, lng: 127.04663357436208 };
const DEFAULT_LEVEL = 7;

/**
 * 카카오 지도
 * @description 셸이 처음 보일 때 한 번 만들고 그 후에는 가리기만 합니다. 탭을 오가도 위치와 확대가 유지됩니다.
 */
export default function KaKaoMap() {
  const containerRef = useRef<HTMLElement>(null);
  /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
  const mapRef = useRef<any>(null);

  const { coords } = useCurrentLocation();
  const hasCenteredRef = useRef(false);

  const [isReady, setIsReady] = useState(false);
  const [isFailed, setIsFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let isCancelled = false;

    /* 창 크기나 두 칸 전환으로 지도의 크기가 바뀌면 보던 곳을 가운데에 두고 다시 맞춥니다 */
    const observer = new ResizeObserver(() => {
      const map = mapRef.current;
      if (!map) return;
      const center = map.getCenter();
      map.relayout();
      map.setCenter(center);
    });

    loadKakaoMaps()
      .then(maps => {
        if (isCancelled) return;

        mapRef.current = new maps.Map(container, {
          center: new maps.LatLng(DEFAULT_CENTER.lat, DEFAULT_CENTER.lng),
          level: DEFAULT_LEVEL,
        });
        mapRef.current.addControl(
          new maps.ZoomControl(),
          maps.ControlPosition.RIGHT,
        );
        observer.observe(container);
        setIsReady(true);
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

  /* 위치를 처음 알게 됐을 때만 옮깁니다. 다시 잴 때마다 옮기면 보던 곳을 잃습니다 */
  useEffect(() => {
    if (!isReady || !coords || hasCenteredRef.current) return;

    hasCenteredRef.current = true;
    mapRef.current.setCenter(
      new window.kakao.maps.LatLng(coords.lat, coords.lng),
    );
  }, [isReady, coords]);

  const handleRetry = () => {
    setIsFailed(false);
    setAttempt(prev => prev + 1);
  };

  return (
    <div className="relative size-full bg-pocket">
      <figure
        ref={containerRef}
        id="map"
        aria-label="카카오 지도"
        className="size-full"
      />
      {isFailed && (
        <div className="absolute inset-0 z-10 flex items-center bg-ground">
          <StateMessage
            title="지도를 불러오지 못했습니다"
            description="네트워크 연결을 확인하고 다시 시도해 주세요."
            onRetryAction={handleRetry}
          />
        </div>
      )}
    </div>
  );
}
