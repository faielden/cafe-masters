'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import CafePanel from '@/components/map/CafePanel';
import type { IPlace } from '@/types/shared/place';
import {
  toLatLng,
  type IKakaoMap,
  type IKakaoOverlay,
} from '@/utils/kakao-map/view';

export interface ICafePopup {
  map: IKakaoMap;
  place: IPlace;
}

/** 패널 안에서 휠을 굴리거나 글자를 끌 때 지도가 함께 움직이지 않게 막을 이벤트 */
const MAP_GESTURES = ['wheel', 'mousedown', 'touchstart', 'dblclick'];

/**
 * 핀 옆에 뜨는 카페 패널 (데스크톱)
 * @description 지도 위의 자리에 붙어 있어 지도를 움직이면 함께 움직입니다. 지도 칸이 좁으면 핀 아래에 둡니다.
 */
export default function CafePopup({ map, place }: ICafePopup) {
  const [host] = useState(() => document.createElement('div'));
  const { coordX, coordY } = place;

  const overlayRef = useRef<IKakaoOverlay | null>(null);

  /* 패널의 effect가 초점을 옮기기 전에 문서에 붙어 있어야 합니다 */
  useLayoutEffect(() => {
    const position = toLatLng({ lat: coordY, lng: coordX });
    if (overlayRef.current) {
      overlayRef.current.setPosition(position);
      /* 새로 그린 핀보다 뒤에 다시 붙입니다. 고른 핀에서 Tab을 누르면 패널로 이어져야 합니다 */
      overlayRef.current.setMap(null);
      overlayRef.current.setMap(map);
      return;
    }

    overlayRef.current = new window.kakao.maps.CustomOverlay({
      map,
      position,
      content: host,
      xAnchor: 0,
      yAnchor: 0,
      zIndex: 5,
      clickable: true,
    });
  }, [map, host, coordX, coordY]);

  useLayoutEffect(
    () => () => {
      overlayRef.current?.setMap(null);
      overlayRef.current = null;
    },
    [map],
  );

  useEffect(() => {
    const stop = (event: Event) => event.stopPropagation();
    MAP_GESTURES.forEach(type => host.addEventListener(type, stop));
    return () =>
      MAP_GESTURES.forEach(type => host.removeEventListener(type, stop));
  }, [host]);

  return createPortal(
    <div className="absolute top-[60px] left-0 max-h-[calc(70dvh-5rem)] w-[350px] -translate-x-1/2 cursor-auto overflow-y-auto overscroll-contain rounded-[18px] bg-panel whitespace-normal text-ink shadow-[0_14px_40px_rgba(28,34,51,.3)] min-[870px]:top-0 min-[870px]:left-[46px] min-[870px]:max-h-[calc(100dvh-3rem)] min-[870px]:translate-x-0 min-[870px]:-translate-y-1/2">
      <CafePanel />
    </div>,
    host,
  );
}
