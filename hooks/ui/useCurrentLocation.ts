import { useEffect } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useLocationStore } from '@/stores/location';

/**
 * 현재 위치
 * @description 허용한 적 없는 기기에서는 이유를 먼저 보여 준 후 버튼을 눌렀을 때만 locate를 부릅니다.
 */
export const useCurrentLocation = () =>
  useLocationStore(
    useShallow(({ status, coords, failure, hasAllowed, locate }) => ({
      status,
      coords,
      failure,
      hasAllowed,
      locate,
    })),
  );

/** 허용한 적 있는 기기에서 앱을 열 때와 돌아왔을 때 위치를 다시 잽니다. 셸에서 한 번만 씁니다 */
export function useAutoLocate(): void {
  useEffect(() => {
    const locateWhenVisible = () => {
      if (document.visibilityState === 'visible')
        void useLocationStore.getState().locateIfAllowed();
    };

    locateWhenVisible();
    document.addEventListener('visibilitychange', locateWhenVisible);
    return () =>
      document.removeEventListener('visibilitychange', locateWhenVisible);
  }, []);
}
