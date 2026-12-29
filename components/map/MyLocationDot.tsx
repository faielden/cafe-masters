'use client';

import { useEffect, useRef } from 'react';
import type { ICoordinates } from '@/utils/shared/geo';
import {
  toLatLng,
  type IKakaoMap,
  type IKakaoOverlay,
} from '@/utils/kakao-map/view';

export interface IMyLocationDot {
  map: IKakaoMap;
  coords: ICoordinates;
}

/** 지도 위의 내 위치 */
export default function MyLocationDot({ map, coords }: IMyLocationDot) {
  const overlayRef = useRef<IKakaoOverlay | null>(null);

  useEffect(() => {
    const position = toLatLng(coords);
    if (overlayRef.current) {
      overlayRef.current.setPosition(position);
      return;
    }

    const dot = document.createElement('div');
    dot.className = 'map-my-location';
    dot.setAttribute('role', 'img');
    dot.setAttribute('aria-label', '내 위치');

    overlayRef.current = new window.kakao.maps.CustomOverlay({
      map,
      position,
      content: dot,
      xAnchor: 0,
      yAnchor: 0,
      zIndex: 1,
    });
  }, [map, coords]);

  useEffect(
    () => () => {
      overlayRef.current?.setMap(null);
      overlayRef.current = null;
    },
    [map],
  );

  return null;
}
