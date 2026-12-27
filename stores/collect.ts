import { create } from 'zustand';

export interface ICollectStore {
  /** 고르지 않았으면 null. 화면은 가장 가까운 카페를 고른 것으로 봅니다 */
  selectedPlaceId: string | null;
  setSelectedPlaceId: (placeId: string | null) => void;
}

/** 수집 탭에서 고른 카페. 데스크톱 지도의 핀과 함께 씁니다 */
export const useCollectStore = create<ICollectStore>()(set => ({
  selectedPlaceId: null,

  setSelectedPlaceId: selectedPlaceId => set({ selectedPlaceId }),
}));
