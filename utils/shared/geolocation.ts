'use client';

import { ICoordinates } from '@/utils/shared/geo';

/** 위치 조회 타임아웃 (ms) */
const GEOLOCATION_TIMEOUT_MS = 8_000;

/** 위치를 얻지 못한 이유 */
export type TLocationFailure =
  | 'denied'
  | 'unavailable'
  | 'timeout'
  | 'unsupported';

export type TLocationResult =
  | { coords: ICoordinates; measuredAt: number; failure: null }
  | { coords: null; measuredAt: null; failure: TLocationFailure };

/**
 * 직전에 측정한 위치를 재사용할 수 있는 시간 (ms)
 * @description 카페에 앉아 있는 동안 여러 번 수집할 때 매번 측위하면 느립니다.
 * 30초 사이에 움직여 봐야 반경 200m를 벗어나지 않습니다.
 */
export const GEOLOCATION_MAX_AGE_MS = 30_000;

/** GeolocationPositionError.code */
const FAILURE_BY_CODE: Record<number, TLocationFailure> = {
  1: 'denied',
  2: 'unavailable',
  3: 'timeout',
};

const toFailure = (failure: TLocationFailure): TLocationResult => ({
  coords: null,
  measuredAt: null,
  failure,
});

/**
 * 현재 위치를 잽니다
 * @description 예외를 던지지 않고 실패 이유를 돌려줍니다. 부르는 순간 브라우저가 권한 창을 띄울 수 있으므로
 * 화면에서는 직접 부르지 않고 useCurrentLocation의 locate를 씁니다.
 * @param maximumAge 브라우저가 가지고 있던 위치를 돌려줘도 되는 시간 (ms). 0이면 반드시 새로 잽니다
 */
export const measureLocation = (
  maximumAge: number = GEOLOCATION_MAX_AGE_MS,
): Promise<TLocationResult> =>
  new Promise(resolve => {
    if (!navigator.geolocation) return resolve(toFailure('unsupported'));

    navigator.geolocation.getCurrentPosition(
      ({ coords, timestamp }) =>
        resolve({
          coords: { lat: coords.latitude, lng: coords.longitude },
          measuredAt: timestamp,
          failure: null,
        }),
      ({ code }) => resolve(toFailure(FAILURE_BY_CODE[code] ?? 'unavailable')),
      {
        enableHighAccuracy: true,
        timeout: GEOLOCATION_TIMEOUT_MS,
        maximumAge,
      },
    );
  });

/** 브라우저가 이미 위치를 거부한 상태인지. 권한 창을 띄우지 않습니다. 확인할 수 없으면 false입니다 */
export const isLocationDenied = async (): Promise<boolean> => {
  try {
    const { state } = await navigator.permissions.query({
      name: 'geolocation',
    });
    return state === 'denied';
  } catch {
    return false;
  }
};
