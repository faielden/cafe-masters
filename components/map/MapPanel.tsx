'use client';

import { Search } from 'lucide-react';
import CafePanel from '@/components/map/CafePanel';
import { closeCafe } from '@/components/map/cafeNavigation';
import MapLayers from '@/components/map/MapLayers';
import MapList from '@/components/map/MapList';
import MapListSheet from '@/components/map/MapListSheet';
import MapSearch from '@/components/map/MapSearch';
import RecommendSheet from '@/components/map/RecommendSheet';
import SheetHandle from '@/components/map/SheetHandle';
import { useMapPlaces, useOpenedCafe } from '@/hooks/kakao-map/useMapPlaces';
import { useCurrentLocation } from '@/hooks/ui/useCurrentLocation';
import { useDocumentTitle } from '@/hooks/ui/useDocumentTitle';
import { useIsDesktop } from '@/hooks/ui/useIsDesktop';
import { usePathMatcher } from '@/hooks/ui/usePathMatcher';
import { APP_PATHS } from '@/lib/paths';
import { useUserStore } from '@/stores/user';
import { pushPath } from '@/utils/shared/navigation';

/** 데스크톱의 왼쪽 칸에 항상 보이는 목록 */
function SideList() {
  const { places } = useMapPlaces();
  const { coords } = useCurrentLocation();

  return (
    <>
      {places.length > 0 && (
        <p className="shrink-0 px-[22px] pb-1 text-[15px] text-ink-muted">
          {coords ? '가까운 순' : '이름순'} {places.length}곳
        </p>
      )}
      <MapList />
    </>
  );
}

/** 지도 아래에 놓이는 카페 패널 (휴대폰) */
function CafeDock() {
  return (
    <section
      aria-label="카페"
      className="pointer-events-auto mt-auto flex max-h-[64dvh] min-h-0 flex-col rounded-t-[20px] bg-panel shadow-[0_-8px_26px_rgba(28,34,51,.2)] motion-safe:animate-sheet-up"
    >
      <SheetHandle
        ariaLabel="카페 패널 닫기"
        onClick={closeCafe}
        onSwipeAction={direction => {
          if (direction === 'down') closeCafe();
        }}
        /* 얇게 보이지만 누르는 영역은 패널의 제목 위까지 이어집니다 */
        className="-mb-7 h-11"
      />
      <div className="min-h-0 overflow-y-auto overscroll-contain">
        <CafePanel />
      </div>
    </section>
  );
}

/**
 * 지도 탭의 찾기·필터·목록·카페 패널
 * @description 휴대폰에서는 지도 위에 겹칩니다. 셸이 이 칸의 누르기를 지도로 통과시키므로,
 * 눌러야 하는 요소에는 pointer-events-auto를 붙입니다.
 * 데스크톱의 카페 패널은 핀 옆에 뜨므로 지도(KaKaoMap)가 그립니다.
 */
export default function MapPanel() {
  const isDesktop = useIsDesktop();
  const { isMapSearch, isMapDetail } = usePathMatcher();
  const { cafe } = useOpenedCafe();
  const isAdmin = useUserStore(state => state.isAdmin);
  useDocumentTitle(cafe?.place.name ?? null);

  if (isMapSearch) return <MapSearch />;

  return (
    <>
      <div className="shrink-0">
        <button
          type="button"
          onClick={() => pushPath(APP_PATHS.MAP_SEARCH())}
          className="pointer-events-auto mx-4 mt-1.5 mb-2 flex h-[50px] w-[calc(100%-2rem)] cursor-pointer items-center gap-2.5 rounded-full bg-panel px-4 text-base text-ink-muted shadow-[0_2px_10px_rgba(28,34,51,.16)] md:bg-field md:shadow-none md:ring-1 md:ring-hair md:ring-inset"
        >
          <Search aria-hidden strokeWidth={1.8} className="size-5" />
          카페 이름으로 찾기
        </button>
        <MapLayers />
      </div>

      {isDesktop ? <SideList /> : isMapDetail ? <CafeDock /> : <MapListSheet />}

      {isAdmin && cafe && !cafe.isRecommended && (
        /* 창도 셸의 '누르기 통과'를 물려받습니다 */
        <div className="pointer-events-auto">
          <RecommendSheet key={cafe.place.placeId} place={cafe.place} />
        </div>
      )}
    </>
  );
}
