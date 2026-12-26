'use client';

import { useEffect, useRef } from 'react';
import { LocateFixed } from 'lucide-react';
import { useCurrentLocation } from '@/hooks/ui/useCurrentLocation';
import { useOverlay } from '@/hooks/ui/useOverlay';
import type { ICoordinates } from '@/utils/shared/geo';

export interface ILocateButton {
  onLocatedAction: (coords: ICoordinates) => void;
}

/** '내 위치' 버튼. 허용한 적 없으면 이유를, 얻지 못했으면 해결 방법을 창(?overlay=location)으로 보여 줍니다 */
export default function LocateButton({ onLocatedAction }: ILocateButton) {
  const { status, coords, hasAllowed, locate } = useCurrentLocation();
  const { overlay, openOverlay } = useOverlay();
  /** 창에서 위치를 얻으면 지도를 옮기기 위해, 이 버튼으로 창을 열었는지 기억합니다 */
  const isWaitingRef = useRef(false);

  const handleClick = async () => {
    const { pathname } = window.location;
    const isFirstTime = !hasAllowed && status === 'idle';

    const located = isFirstTime ? null : await locate();
    /* 재는 동안 카페를 고르거나 다른 화면으로 갔으면 지도를 옮기지도, 창을 띄우지도 않습니다 */
    if (window.location.pathname !== pathname) return;
    if (located) return onLocatedAction(located);

    isWaitingRef.current = true;
    openOverlay('location');
  };

  useEffect(() => {
    if (!isWaitingRef.current) return;

    if (status === 'ready' && coords) {
      isWaitingRef.current = false;
      onLocatedAction(coords);
    } else if (overlay !== 'location') isWaitingRef.current = false;
  }, [status, coords, overlay, onLocatedAction]);

  return (
    <button
      type="button"
      aria-label="내 위치"
      aria-busy={status === 'locating' || undefined}
      onClick={handleClick}
      className="absolute right-4 bottom-20 z-1 flex size-12 cursor-pointer items-center justify-center rounded-full bg-panel text-ink shadow-[0_2px_10px_rgba(28,34,51,.24)] md:right-[22px] md:bottom-[22px]"
    >
      <LocateFixed
        aria-hidden
        strokeWidth={1.8}
        className={
          status === 'locating' ? 'motion-safe:animate-pulse' : undefined
        }
      />
    </button>
  );
}
