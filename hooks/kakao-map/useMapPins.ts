'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { clusterPoints } from '@/utils/kakao-map/cluster';
import { createPinElement, type IPin } from '@/utils/kakao-map/pin';
import {
  moveMap,
  toLatLng,
  type IKakaoMap,
  type IKakaoOverlay,
} from '@/utils/kakao-map/view';

/** 같은 자리에 겹친 핀을 옆으로 옮기는 간격(px). 핀의 폭과 같습니다 */
const SHIFT_PX = 48;

const Z_INDEX = { pin: 2, picked: 4 };

export interface IMapPins {
  map: IKakaoMap;
  pins: IPin[];
  /** 묶지 않고 크게 보여 줄 카페 */
  pickedId: string | null;
  onPickAction: (pin: IPin) => void;
  /** 마우스를 올리거나 초점이 갔을 때 */
  onPreviewAction?: (pin: IPin) => void;
}

export interface IDrawnPin {
  placeId: string;
  overlay: IKakaoOverlay;
  element: HTMLButtonElement;
}

/** 초점이 사라졌을 때만 그 카페의 핀으로 되돌립니다. 다른 곳에 있는 초점은 가져오지 않습니다 */
const restoreFocus = (
  drawn: Map<string, IDrawnPin>,
  focusedId: string | null,
): void => {
  if (!focusedId || document.activeElement !== document.body) return;

  [...drawn.values()]
    .find(({ placeId }) => placeId === focusedId)
    ?.element.focus({ preventScroll: true });
};

/**
 * 지도의 핀과 묶음
 * @description 이전에 그린 것과 비교해 달라진 핀만 지우고 만듭니다. 다시 묶는 때는 목록·확대 단계·고른 카페가
 * 바뀔 때입니다. 지도를 끌 때는 핀끼리의 거리가 같으므로 계산하지 않습니다.
 */
export function useMapPins({
  map,
  pins,
  pickedId,
  onPickAction,
  onPreviewAction,
}: IMapPins): void {
  const [level, setLevel] = useState(() => map.getLevel());

  /** 모양과 자리를 적은 글자가 key입니다. 같으면 다시 만들지 않습니다 */
  const drawnRef = useRef(new Map<string, IDrawnPin>());
  /** 키보드로 고른 핀. 핀을 다시 만들거나 지도를 옮기는 동안 초점이 사라지면 되돌립니다 */
  const focusedIdRef = useRef<string | null>(null);

  const actionsRef = useRef({ onPickAction, onPreviewAction });
  useEffect(() => {
    actionsRef.current = { onPickAction, onPreviewAction };
  });

  useEffect(() => {
    const { event } = window.kakao.maps;

    const handleIdle = () =>
      restoreFocus(drawnRef.current, focusedIdRef.current);
    const forgetFocus = () => (focusedIdRef.current = null);
    /* 핀에서 다른 곳으로 옮겨 갔으면 잊습니다. 나중에 그 초점이 사라져도 핀으로 돌아오지 않습니다 */
    const handleFocusIn = ({ target }: FocusEvent) => {
      const focused = [...drawnRef.current.values()].find(
        ({ element }) => element === target,
      );
      if (focused?.placeId !== focusedIdRef.current) forgetFocus();
    };
    const updateLevel = () => setLevel(map.getLevel());

    updateLevel();
    event.addListener(map, 'zoom_changed', updateLevel);
    event.addListener(map, 'idle', handleIdle);
    window.addEventListener('pointerdown', forgetFocus);
    document.addEventListener('focusin', handleFocusIn);

    return () => {
      event.removeListener(map, 'zoom_changed', updateLevel);
      event.removeListener(map, 'idle', handleIdle);
      window.removeEventListener('pointerdown', forgetFocus);
      document.removeEventListener('focusin', handleFocusIn);
    };
  }, [map]);

  /* 패널(CafePopup)보다 먼저 그려야 고른 핀의 다음 순서가 패널입니다 */
  useLayoutEffect(() => {
    const { CustomOverlay } = window.kakao.maps;
    const projection = map.getProjection();
    const drawn = drawnRef.current;

    const pinById = new Map(pins.map(pin => [pin.place.placeId, pin]));
    const points = pins.map(({ place: { placeId, coordX, coordY } }) => {
      const { x, y } = projection.pointFromCoords(
        toLatLng({ lat: coordY, lng: coordX }),
      );
      return { id: placeId, x, y };
    });

    const next = new Map(
      clusterPoints(points, { level, pickedId }).map(
        ({ id, memberIds, shift }) => {
          const pin = pinById.get(id)!;
          const isPicked = id === pickedId;
          const { place, face, card, cardCount } = pin;
          const key = JSON.stringify([
            place,
            face,
            card?.material,
            card?.ratings,
            cardCount,
            memberIds.length,
            isPicked,
            shift,
          ]);
          return [key, { pin, memberCount: memberIds.length, isPicked, shift }];
        },
      ),
    );

    drawn.forEach(({ overlay }, key) => {
      if (next.has(key)) return;
      overlay.setMap(null);
      drawn.delete(key);
    });

    next.forEach(({ pin, memberCount, isPicked, shift }, key) => {
      if (drawn.has(key)) return;

      const { placeId, coordX, coordY } = pin.place;
      const coords = { lat: coordY, lng: coordX };
      const element = createPinElement({ pin, memberCount, isPicked });
      if (shift) element.style.marginLeft = `${shift * SHIFT_PX}px`;

      element.addEventListener('click', ({ detail }) => {
        /* 키보드로 누르면 detail이 0입니다 */
        focusedIdRef.current = detail === 0 ? placeId : null;
        if (memberCount > 1)
          moveMap(map, coords, { level: Math.max(map.getLevel() - 2, 1) });
        else actionsRef.current.onPickAction(pin);
      });
      if (memberCount === 1) {
        const preview = () => actionsRef.current.onPreviewAction?.(pin);
        element.addEventListener('pointerenter', preview);
        element.addEventListener('focus', preview);
      }

      drawn.set(key, {
        placeId,
        element,
        overlay: new CustomOverlay({
          map,
          position: toLatLng(coords),
          content: element,
          /* 크기를 재지 않고 CSS가 가운데로 맞춥니다 */
          xAnchor: 0,
          yAnchor: 0,
          zIndex: isPicked ? Z_INDEX.picked : Z_INDEX.pin,
          clickable: true,
        }),
      });
    });

    restoreFocus(drawn, focusedIdRef.current);
  }, [map, pins, pickedId, level]);

  useEffect(() => {
    const drawn = drawnRef.current;
    return () => {
      drawn.forEach(({ overlay }) => overlay.setMap(null));
      drawn.clear();
    };
  }, [map]);
}
