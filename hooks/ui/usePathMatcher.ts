import { useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { APP_PATHS } from '@/lib/paths';

const COLLECTION_PATTERN = new RegExp(
  `^${APP_PATHS.COLLECTION}(?:/detail/([^/]+)(/record)?)?$`,
);
const MAP_PATTERN = new RegExp(
  `^${APP_PATHS.MAP}(?:/(search)|/detail/([^/]+))?$`,
);

export interface IPathMatcher {
  /** 셸을 그리는 주소 */
  isApp: boolean;
  isCollect: boolean;
  /** 컬렉션 탭 전체. 상세와 기록을 포함합니다 */
  isCollection: boolean;
  isCollectionDetail: boolean;
  isCollectionRecord: boolean;
  /** 지도 탭 전체. 이름으로 찾기와 카페 패널을 포함합니다 */
  isMap: boolean;
  isMapSearch: boolean;
  isMapDetail: boolean;
  isProfile: boolean;
  /** 컬렉션에서는 카드 ID, 지도에서는 장소 ID */
  detailId: string | null;
}

/** 지금 주소가 어느 화면인지. 없는 주소에는 셸을 그리지 않도록 정확히 맞는 것만 앱 화면으로 봅니다 */
export function usePathMatcher(): IPathMatcher {
  const pathname = usePathname();

  return useMemo(() => {
    const collection = pathname.match(COLLECTION_PATTERN);
    const map = pathname.match(MAP_PATTERN);
    const isCollect = pathname === APP_PATHS.COLLECT;
    const isProfile = pathname === APP_PATHS.PROFILE;

    return {
      isApp: isCollect || !!collection || !!map || isProfile,
      isCollect,
      isCollection: !!collection,
      isCollectionDetail: !!collection?.[1] && !collection[2],
      isCollectionRecord: !!collection?.[2],
      isMap: !!map,
      isMapSearch: !!map?.[1],
      isMapDetail: !!map?.[2],
      isProfile,
      detailId: collection?.[1] ?? map?.[2] ?? null,
    };
  }, [pathname]);
}
