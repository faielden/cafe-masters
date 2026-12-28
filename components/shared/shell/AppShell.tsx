'use client';

import { Suspense, useState } from 'react';
import dynamic from 'next/dynamic';
import CollectSkeleton from '@/components/collect/CollectSkeleton';
import CollectionSkeleton from '@/components/collection/CollectionSkeleton';
import MapPanelSkeleton from '@/components/map/MapPanelSkeleton';
import SealedPackSheet from '@/components/opening/SealedPackSheet';
import ProfileSkeleton from '@/components/profile/ProfileSkeleton';
import { ErrorBoundaryWrapper } from '@/components/shared/ErrorBoundaryWrapper';
import { LocationSheet } from '@/components/shared/LocationGuide';
import BottomTabs from '@/components/shared/shell/BottomTabs';
import Sky from '@/components/shared/Sky';
import { useAutoLocate } from '@/hooks/ui/useCurrentLocation';
import { useIsDesktop } from '@/hooks/ui/useIsDesktop';
import { usePathMatcher } from '@/hooks/ui/usePathMatcher';
import { cn } from '@/lib/cn';

const Collect = dynamic(() => import('@/components/collect/Collect'), {
  ssr: false,
  loading: () => <CollectSkeleton />,
});
const Collection = dynamic(() => import('@/components/collection/Collection'), {
  ssr: false,
  loading: () => <CollectionSkeleton />,
});
const CollectionStage = dynamic(
  () => import('@/components/collection/CollectionStage'),
  { ssr: false },
);
const MapPanel = dynamic(() => import('@/components/map/MapPanel'), {
  ssr: false,
  loading: () => <MapPanelSkeleton />,
});
const Profile = dynamic(() => import('@/components/profile/Profile'), {
  ssr: false,
  loading: () => <ProfileSkeleton />,
});
const KaKaoMap = dynamic(() => import('@/components/shared/KaKaoMap'), {
  ssr: false,
});

/**
 * 앱 화면의 셸
 * @description 주소를 보고 알맞은 Presenter를 고릅니다. 휴대폰은 한 칸이고, 801px부터 왼쪽은 휴대폰 화면,
 * 오른쪽은 지도(수집·지도) 또는 고른 카드(컬렉션·프로필)입니다.
 */
export default function AppShell() {
  const { isCollect, isCollectionRecord, isMap, isProfile } = usePathMatcher();
  const isDesktop = useIsDesktop();
  useAutoLocate();

  /* 지도는 처음 보일 때 만들고 그 후에는 가리기만 합니다. 휴대폰의 수집 탭은 지도를 받지 않습니다 */
  const isMapVisible = isMap || (isCollect && isDesktop);
  const [hasOpenedMap, setHasOpenedMap] = useState(false);
  if (isMapVisible && !hasOpenedMap) setHasOpenedMap(true);

  const [name, presenter] = isCollect
    ? ['수집', <Collect key="collect" />]
    : isMap
      ? ['지도', <MapPanel key="map" />]
      : isProfile
        ? ['프로필', <Profile key="profile" />]
        : ['컬렉션', <Collection key="collection" />];

  return (
    <div className="group/shell on-backdrop relative h-dvh overflow-hidden wrap-break-word break-keep [--tabs-height:calc(3.75rem+max(0.75rem,env(safe-area-inset-bottom)))]">
      <Sky isShell className="absolute inset-0" />

      {/* 휴대폰의 지도 탭에서는 이 칸이 지도 위에 겹치므로 누르기를 지도로 통과시킵니다 */}
      <div
        data-hides-clouds={isMap || undefined}
        className={cn(
          'peer relative z-10 flex h-full flex-col md:w-[390px] md:border-r md:border-line',
          isMap && 'pointer-events-none md:pointer-events-auto',
        )}
      >
        <p className="hidden shrink-0 px-[22px] pt-5 font-dunggeunmo text-[19px] tracking-[.02em] md:block">
          CAFE MASTERS
        </p>
        <div className="flex min-h-0 flex-1 flex-col">
          <ErrorBoundaryWrapper
            key={name}
            featureName={name}
            message="화면을 불러오는 중 문제가 생겼습니다"
          >
            {presenter}
          </ErrorBoundaryWrapper>
        </div>
        {/* 기록 입력에서는 이 자리에 저장 줄이 놓입니다 */}
        {!isCollectionRecord && <BottomTabs />}
      </div>

      {/* 휴대폰에서는 지도 탭의 바닥, 데스크톱에서는 오른쪽 칸입니다. 가려도 크기가 남아 다시 맞출 일이 없습니다.
          isolate는 지도의 핀과 실패 화면이 왼쪽 칸 위로 올라오지 않게 합니다.
          휴대폰에서 지도를 덮는 화면(data-covers-map)이 뜨면 바탕을 칠하는 대신 지도를 숨겨 하늘이 이어집니다 */}
      {hasOpenedMap && (
        <div
          className={cn(
            'absolute inset-x-0 top-0 bottom-(--tabs-height) isolate max-md:peer-has-data-covers-map:invisible md:bottom-0 md:left-[390px]',
            !isMapVisible && 'invisible',
          )}
        >
          <ErrorBoundaryWrapper
            featureName="지도"
            message="지도를 불러오는 중 문제가 생겼습니다"
          >
            <KaKaoMap />
          </ErrorBoundaryWrapper>
        </div>
      )}

      {isDesktop && !isMapVisible && (
        <section
          aria-label="고른 카드"
          className="absolute inset-y-0 right-0 left-[390px]"
        >
          <ErrorBoundaryWrapper
            featureName="고른 카드"
            message="카드를 불러오는 중 문제가 생겼습니다"
          >
            <CollectionStage />
          </ErrorBoundaryWrapper>
        </section>
      )}

      {/* 여러 탭에서 뜨는 창. useSearchParams를 씁니다. 경계가 없으면 빌드가 이 화면을 정적으로 만들어 보다가 멈춥니다 */}
      <Suspense>
        <LocationSheet />
        <SealedPackSheet />
      </Suspense>
    </div>
  );
}
