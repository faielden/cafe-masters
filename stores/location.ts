import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ICoordinates } from '@/utils/shared/geo';
import {
  GEOLOCATION_MAX_AGE_MS,
  isLocationDenied,
  measureLocation,
  type TLocationFailure,
} from '@/utils/shared/geolocation';

export interface ILocationStore {
  /** idle은 이번에 앱을 연 후 아직 위치를 요청하지 않은 상태입니다 */
  status: 'idle' | 'locating' | 'ready' | 'failed';
  /** 다시 재는 동안에는 직전 위치가 남습니다. 실패하면 null입니다 */
  coords: ICoordinates | null;
  /** 다시 재는 동안에는 직전 실패 이유가 남습니다. 성공하면 null입니다 */
  failure: TLocationFailure | null;
  /** 브라우저가 알려 준 측정 시각 */
  measuredAt: number | null;
  /** 이 기기에서 위치를 얻은 적이 있는지 */
  hasAllowed: boolean;

  /**
   * 30초 이내에 잰 위치가 있으면 그대로, 없으면 다시 잽니다. 권한 창이 뜰 수 있습니다
   * @param options.isFresh 30초와 관계없이 새로 잽니다. 사용자가 '위치 다시 찾기'를 직접 눌렀을 때 씁니다
   */
  locate: (options?: { isFresh?: boolean }) => Promise<ICoordinates | null>;
  /** 앱을 열거나 돌아왔을 때. 허용한 적 없는 기기에서는 권한 창을 띄우지 않습니다 */
  locateIfAllowed: () => Promise<void>;
}

/** 재고 있는 위치. 동시에 여러 곳에서 불러도 한 번만 잽니다 */
let measuring: Promise<ICoordinates | null> | null = null;

/** 현재 위치. 좌표는 메모리에만 두고, 저장하는 것은 허용한 적이 있다는 표시뿐입니다 */
export const useLocationStore = create<ILocationStore>()(
  persist(
    (set, get) => ({
      status: 'idle',
      coords: null,
      failure: null,
      measuredAt: null,
      hasAllowed: false,

      locate: ({ isFresh = false } = {}) => {
        const { coords, measuredAt } = get();
        if (
          !isFresh &&
          coords &&
          measuredAt &&
          Date.now() - measuredAt <= GEOLOCATION_MAX_AGE_MS
        )
          return Promise.resolve(coords);

        measuring ??= (async () => {
          set({ status: 'locating' });
          const result = await measureLocation(isFresh ? 0 : undefined);
          measuring = null;
          set(
            result.coords
              ? { ...result, status: 'ready', hasAllowed: true }
              : { ...result, status: 'failed' },
          );
          return result.coords;
        })();

        return measuring;
      },

      locateIfAllowed: async () => {
        if (await isLocationDenied()) {
          /* 확인하는 사이에 사용자가 직접 요청했으면 그 결과를 따릅니다 */
          if (get().status === 'idle')
            set({ status: 'failed', failure: 'denied' });
          return;
        }
        if (get().hasAllowed) await get().locate();
      },
    }),
    {
      name: 'locationStore',
      partialize: ({ hasAllowed }) => ({ hasAllowed }),
    },
  ),
);
