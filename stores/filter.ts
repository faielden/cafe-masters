import { create } from 'zustand';
import type { MaterialKey } from '@/utils/shared/card';

/** 같은 종류 안에서는 '또는', 종류끼리는 '그리고'. 빈 배열은 거르지 않는다는 뜻입니다 */
export interface ICollectionFilter {
  materials: MaterialKey[];
  /** 짧은 시·도 이름. utils/shared/card.ts의 formatProvince와 같은 값입니다 */
  regions: string[];
  /** 0은 별점 없음입니다 */
  ratings: number[];
}

/** grade는 별점이 아니라 재질의 희귀도입니다 */
export type TCollectionSort = 'latest' | 'oldest' | 'grade';

export type TMapLayer = 'collection' | 'bookmark' | 'recommendation';

interface IFilterStore {
  collectionFilter: ICollectionFilter;
  collectionSort: TCollectionSort;
  /** 카드 이름으로 찾기 */
  collectionKeyword: string;
  /** 지도에 보이는 종류 */
  mapLayers: Record<TMapLayer, boolean>;

  setCollectionFilter: (filter: ICollectionFilter) => void;
  setCollectionSort: (sort: TCollectionSort) => void;
  setCollectionKeyword: (keyword: string) => void;
  toggleMapLayer: (layer: TMapLayer) => void;
  showOnlyMapLayer: (layer: TMapLayer) => void;
}

/**
 * 컬렉션과 지도의 필터
 * @description 저장하지 않습니다. 남겨 둔 필터 때문에 다음에 열었을 때 카드가 적어 보이면 안 됩니다.
 */
export const useFilterStore = create<IFilterStore>()(set => ({
  collectionFilter: { materials: [], regions: [], ratings: [] },
  collectionSort: 'latest',
  collectionKeyword: '',
  mapLayers: { collection: true, bookmark: true, recommendation: true },

  setCollectionFilter: collectionFilter => set({ collectionFilter }),
  setCollectionSort: collectionSort => set({ collectionSort }),
  setCollectionKeyword: collectionKeyword => set({ collectionKeyword }),
  toggleMapLayer: layer =>
    set(({ mapLayers }) => ({
      mapLayers: { ...mapLayers, [layer]: !mapLayers[layer] },
    })),
  showOnlyMapLayer: layer =>
    set({
      mapLayers: {
        collection: false,
        bookmark: false,
        recommendation: false,
        [layer]: true,
      },
    }),
}));
