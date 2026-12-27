import { create } from 'zustand';

export interface ICoveredHeight {
  /** 찾기 칸과 필터 */
  top: number;
  /** 카페 패널. 닫혀 있으면 0 */
  bottom: number;
}

export interface IMapStore {
  /** 카페를 고른 횟수. 같은 카페를 다시 고르면 주소가 그대로라 이 값으로 압니다 */
  pickCount: number;
  /** 휴대폰에서 지도를 덮은 높이(px). 고른 핀을 그 사이에 둡니다 */
  coveredHeight: ICoveredHeight;
  countPick: () => void;
  setCoveredHeight: (edge: keyof ICoveredHeight, height: number) => void;
}

/** 지도 탭의 왼쪽 칸(MapPanel)과 지도(KaKaoMap)가 함께 쓰는 값. 고른 카페는 여기가 아니라 주소에 있습니다 */
export const useMapStore = create<IMapStore>()(set => ({
  pickCount: 0,
  coveredHeight: { top: 0, bottom: 0 },

  countPick: () => set(({ pickCount }) => ({ pickCount: pickCount + 1 })),
  setCoveredHeight: (edge, height) =>
    set(({ coveredHeight }) =>
      coveredHeight[edge] === height
        ? {}
        : { coveredHeight: { ...coveredHeight, [edge]: height } },
    ),
}));
