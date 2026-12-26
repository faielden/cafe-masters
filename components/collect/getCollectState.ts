import type { ILocationStore } from '@/stores/location';
import { COLLECT_RADIUS_M } from '@/utils/shared/geo';

export type TCollectState =
  /** 위치를 쓰는 이유를 먼저 보여 줍니다 */
  | 'firstVisit'
  | 'searching'
  | 'locationFailed'
  | 'searchFailed'
  | 'noCafe'
  | 'collectedToday'
  | 'collectable'
  /** 고른 카페가 200m 밖 */
  | 'away';

export interface ICollectConditions {
  location: Pick<ILocationStore, 'status' | 'coords' | 'hasAllowed'>;
  /** 근처 카페 검색 */
  search: { isPending: boolean; isError: boolean };
  /** 고른 카페까지의 거리(m). 근처에 카페가 없으면 null입니다 */
  distance: number | null;
  /** 고른 카페에서 오늘 뽑은 카드가 있는지 */
  hasTodayCard: boolean;
}

/** 수집 탭이 보여 줄 화면을 정합니다. 위에서부터 먼저 맞는 것입니다 */
export const getCollectState = ({
  location: { status, coords, hasAllowed },
  search,
  distance,
  hasTodayCard,
}: ICollectConditions): TCollectState => {
  if (status === 'idle' && !hasAllowed) return 'firstVisit';
  if (status === 'failed') return 'locationFailed';
  /* status가 아니라 coords를 봅니다. 다시 재는 동안에는 직전 위치가 남아 있어 보던 화면을 그대로 둡니다 */
  if (!coords || search.isPending) return 'searching';
  if (search.isError) return 'searchFailed';
  if (distance === null) return 'noCafe';
  if (distance > COLLECT_RADIUS_M) return 'away';
  return hasTodayCard ? 'collectedToday' : 'collectable';
};
