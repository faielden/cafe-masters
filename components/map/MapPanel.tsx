'use client';

import { useRef, type Ref } from 'react';
import { Search } from 'lucide-react';
import CafeDock from '@/components/map/CafeDock';
import MapLayers from '@/components/map/MapLayers';
import MapList from '@/components/map/MapList';
import MapListSheet from '@/components/map/MapListSheet';
import { openSearch } from '@/components/map/mapNavigation';
import MapSearch from '@/components/map/MapSearch';
import RecommendSheet from '@/components/map/RecommendSheet';
import { useCoveredHeight } from '@/hooks/kakao-map/useCoveredHeight';
import { useMapPlaces, useOpenedCafe } from '@/hooks/kakao-map/useMapPlaces';
import { useCurrentLocation } from '@/hooks/ui/useCurrentLocation';
import { useDocumentTitle } from '@/hooks/ui/useDocumentTitle';
import { useIsDesktop } from '@/hooks/ui/useIsDesktop';
import { usePathMatcher } from '@/hooks/ui/usePathMatcher';
import { useRestoreFocus } from '@/hooks/ui/useRestoreFocus';
import { useUserStore } from '@/stores/user';

/** 찾기 칸과 필터. 휴대폰에서는 지도의 위쪽을 덮습니다 */
function MapTools({ searchRef }: { searchRef: Ref<HTMLButtonElement> }) {
  const toolsRef = useRef<HTMLDivElement>(null);
  useCoveredHeight(toolsRef, 'top');

  return (
    <div ref={toolsRef} className="shrink-0">
      <button
        ref={searchRef}
        type="button"
        onClick={openSearch}
        className="pointer-events-auto mx-4 mt-1.5 mb-2 flex h-[50px] w-[calc(100%-2rem)] cursor-pointer items-center gap-2.5 rounded-full bg-panel px-4 text-base text-ink-muted shadow-[0_2px_10px_rgba(28,34,51,.16)] md:bg-field md:shadow-none md:ring-1 md:ring-hair md:ring-inset"
      >
        <Search aria-hidden strokeWidth={1.8} className="size-5" />
        카페 이름으로 찾기
      </button>
      <MapLayers />
    </div>
  );
}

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

  /* 패널이나 찾기를 닫아 누른 버튼이 사라졌으면 휴대폰은 손잡이로, 데스크톱은 찾기 칸으로 초점을 옮깁니다 */
  const searchRef = useRef<HTMLButtonElement>(null);
  const handleRef = useRef<HTMLButtonElement>(null);
  useRestoreFocus(
    isDesktop ? searchRef : handleRef,
    isMapSearch ? 'search' : isMapDetail ? 'panel' : 'list',
  );

  if (isMapSearch) return <MapSearch />;

  return (
    <>
      <MapTools searchRef={searchRef} />

      {isDesktop ? (
        <SideList />
      ) : isMapDetail ? (
        <CafeDock />
      ) : (
        <MapListSheet handleRef={handleRef} />
      )}

      {isAdmin && cafe && !cafe.isRecommended && (
        /* 창도 셸의 '누르기 통과'를 물려받습니다 */
        <div className="pointer-events-auto">
          <RecommendSheet key={cafe.place.placeId} place={cafe.place} />
        </div>
      )}
    </>
  );
}
