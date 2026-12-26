'use client';

import { useEffect } from 'react';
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
  useEffect(() => {
    const dot = document.createElement('div');
    dot.className = 'map-my-location';
    dot.setAttribute('role', 'img');
    dot.setAttribute('aria-label', '내 위치');

    const overlay: IKakaoOverlay = new window.kakao.maps.CustomOverlay({
      map,
      position: toLatLng(coords),
      content: dot,
      xAnchor: 0,
      yAnchor: 0,
      zIndex: 1,
    });
    return () => overlay.setMap(null);
  }, [map, coords]);

  return null;
}
