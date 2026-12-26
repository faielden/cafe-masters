'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import CollectLayout, {
  HERO_POCKET_CLASS,
} from '@/components/collect/CollectLayout';
import CollectSkeleton from '@/components/collect/CollectSkeleton';
import {
  getCollectState,
  type TCollectState,
} from '@/components/collect/getCollectState';
import CollectButton from '@/components/opening/CollectButton';
import PackFront from '@/components/opening/PackFront';
import Button from '@/components/shared/Button';
import CafeCard from '@/components/shared/card/CafeCard';
import Pocket from '@/components/shared/card/Pocket';
import TiltCard from '@/components/shared/card/TiltCard';
import {
  LocationFailure,
  LocationReason,
} from '@/components/shared/LocationGuide';
import { useNearbyCafes } from '@/hooks/kakao-map/useNearbyCafes';
import { useCollectionCafes } from '@/hooks/supabase/collection';
import { useAuthStatus } from '@/hooks/ui/useAuthStatus';
import { useCurrentLocation } from '@/hooks/ui/useCurrentLocation';
import { APP_PATHS } from '@/lib/paths';
import { useCollectStore } from '@/stores/collect';
import type { IPlace } from '@/types/shared/place';
import type { ISupabaseCollectionCafe } from '@/types/supabase/collection';
import { getCardDate, isDrawnToday } from '@/utils/shared/card';
import {
  COLLECT_RADIUS_M,
  formatDistance,
  type ICoordinates,
} from '@/utils/shared/geo';

type TNearbyCafe = IPlace & { distance: number };

/** 고른 카페 아래에 보여 주는 다른 카페의 수 */
const OTHER_CAFE_COUNT = 5;

/** 수집 탭 */
export default function Collect() {
  const location = useCurrentLocation();
  const { cafes, isPending, isError, refetch } = useNearbyCafes(
    location.coords,
  );
  const { cafe, others, selectCafe } = useSelectedCafe(cafes, location.coords);
  const { collectionCafes } = useCollectionCafes();

  const todayCard = collectionCafes.find(
    card => card.place_id === cafe?.placeId && isDrawnToday(card),
  );
  const state = getCollectState({
    location,
    search: { isPending, isError },
    distance: cafe && cafe.distance,
    hasTodayCard: !!todayCard,
  });

  switch (state) {
    case 'firstVisit':
      return (
        <CollectLayout title="근처 카페 찾기" hero={<HeroPack />}>
          <h2 className="mt-[18px] mb-1 text-center font-dunggeunmo text-2xl leading-[1.24]">
            지금 있는 카페에서
            <br />
            팩을 뜯어 보세요
          </h2>
          <LocationReason />
          <SearchByNameButton />
        </CollectLayout>
      );
    case 'searching':
      return (
        <CollectSkeleton
          label={
            location.coords ? '근처 카페를 찾는 중입니다…' : '위치 확인 중…'
          }
        />
      );
    case 'locationFailed':
      return (
        <CollectLayout title="근처 카페 찾기" hero={<HeroPack isDimmed />}>
          <div className="mt-[18px]">
            <LocationFailure />
          </div>
          <SearchByNameButton />
        </CollectLayout>
      );
    case 'searchFailed':
      return (
        <CollectLayout
          title="지금 있는 곳 근처"
          hasActions
          hero={<HeroPack isDimmed />}
        >
          <Notice
            isAlert
            title="근처 카페를 불러오지 못했습니다"
            description="네트워크 연결을 확인하고 다시 시도해 주세요."
          >
            <Button text="다시 시도" onClick={() => void refetch()} />
          </Notice>
        </CollectLayout>
      );
    case 'noCafe':
      return (
        <CollectLayout
          title="지금 있는 곳 근처"
          hasActions
          hero={<HeroPack isDimmed />}
        >
          <Notice
            title="근처에 카페가 없습니다"
            description="20km 안에서 찾지 못했습니다. 카카오맵에 카페로 등록된 곳만 나옵니다."
          >
            <Button href={APP_PATHS.MAP_SEARCH()} text="카페 이름으로 찾기" />
          </Notice>
        </CollectLayout>
      );
    default:
      /* 나머지 세 상태에는 고른 카페가 있습니다 */
      return (
        cafe && (
          <NearbyCafe
            state={state}
            cafe={cafe}
            others={others}
            todayCard={todayCard}
            onSelectAction={selectCafe}
          />
        )
      );
  }
}

/**
 * 고른 카페와 나머지 근처 카페
 * @description 고르지 않았으면 가장 가까운 카페입니다. 지도의 핀에서는 멀리 있는 카페도 고를 수 있습니다.
 */
function useSelectedCafe(cafes: TNearbyCafe[], coords: ICoordinates | null) {
  const selectedPlaceId = useCollectStore(state => state.selectedPlaceId);
  const selectCafe = useCollectStore(state => state.setSelectedPlaceId);

  const selected = cafes.find(({ placeId }) => placeId === selectedPlaceId);
  const cafe = selected ?? cafes[0] ?? null;
  const others = cafes
    .filter(({ placeId }) => placeId !== cafe?.placeId)
    .slice(0, OTHER_CAFE_COUNT);

  /* 자리를 옮기면 전에 고른 카페를 잊습니다. 남겨 두면 새 카페에 앉아서도 멀리 있는 카페가 보입니다 */
  const isStillNear =
    !!selected &&
    (selected.distance <= COLLECT_RADIUS_M ||
      cafes.indexOf(selected) <= OTHER_CAFE_COUNT);
  const checkedCoordsRef = useRef<ICoordinates | null>(null);
  useEffect(() => {
    const hasMoved = checkedCoordsRef.current !== coords;
    checkedCoordsRef.current = coords;
    if (hasMoved && selectedPlaceId && !isStillNear) selectCafe(null);
  }, [coords, selectedPlaceId, isStillNear, selectCafe]);

  return { cafe, others, selectCafe };
}

export interface INearbyCafe {
  state: Extract<TCollectState, 'collectedToday' | 'collectable' | 'away'>;
  cafe: TNearbyCafe;
  others: TNearbyCafe[];
  todayCard?: ISupabaseCollectionCafe;
  onSelectAction: (placeId: string) => void;
}

function NearbyCafe({
  state,
  cafe,
  others,
  todayCard,
  onSelectAction,
}: INearbyCafe) {
  const nameRef = useRef<HTMLHeadingElement>(null);
  const distance = formatDistance(cafe.distance);

  /* 누른 줄은 목록에서 빠지므로 초점을 바뀐 이름으로 옮깁니다. 목록을 내려 보던 화면도 함께 올라옵니다 */
  const handleSelect = (placeId: string) => {
    flushSync(() => onSelectAction(placeId));
    nameRef.current?.focus();
  };

  return (
    <CollectLayout
      title="지금 있는 곳 근처"
      hasActions
      hero={
        state === 'collectedToday' && todayCard ? (
          <TiltCard hasLight className={HERO_POCKET_CLASS}>
            <CafeCard
              name={todayCard.name}
              date={getCardDate(todayCard)}
              address={todayCard.address}
              material={todayCard.material ?? ''}
              ratings={todayCard.ratings}
              image={todayCard.image}
              isAnimated
            />
          </TiltCard>
        ) : (
          <HeroPack isAway={state === 'away'} />
        )
      }
    >
      <div className="mt-[18px] mb-4 text-center">
        <h2
          ref={nameRef}
          tabIndex={-1}
          className="line-clamp-2 font-dunggeunmo text-2xl leading-[1.24] text-balance outline-none"
        >
          {cafe.name}
        </h2>
        <p className="mt-1 text-[15px] text-ink-muted">
          {state === 'collectedToday' &&
            '오늘 수집했습니다. 내일 다시 뽑을 수 있습니다'}
          {state === 'collectable' && `여기서 ${distance}`}
          {state === 'away' && (
            <>
              여기서 {distance}입니다.
              <br />
              {COLLECT_RADIUS_M}m 안에 들어가면 뜯을 수 있습니다.
            </>
          )}
        </p>
      </div>

      {state === 'collectedToday' && todayCard && (
        <Button
          variant="line"
          href={APP_PATHS.COLLECTION_DETAIL(todayCard.id)}
          text="카드 보기"
        />
      )}
      {state === 'collectable' && <CollectAction cafe={cafe} />}
      {state === 'away' && (
        <Button
          href={APP_PATHS.MAP_DETAIL(cafe.placeId, cafe.name)}
          text="지도에서 보기"
        />
      )}

      <ul aria-label="근처 다른 카페" className="mt-2.5">
        {others.map(({ placeId, name, distance: otherDistance }) => (
          <li key={placeId} className="border-t border-line first:border-0">
            <button
              type="button"
              onClick={() => handleSelect(placeId)}
              className="flex h-[50px] w-full cursor-pointer items-center justify-between gap-3 text-left text-base"
            >
              <span className="truncate">{name}</span>
              <span className="shrink-0 text-[15px] text-ink-muted tabular-nums">
                {formatDistance(otherDistance)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </CollectLayout>
  );
}

/** 로그인을 확인하는 동안에는 '수집하기'를 누를 수 없게 둡니다. 로그인 버튼이 잠깐 보이지 않습니다 */
function CollectAction({ cafe }: { cafe: TNearbyCafe }) {
  const authStatus = useAuthStatus();

  if (authStatus === 'signedOut')
    return <Button href="/signin" text="로그인하고 수집하기" />;
  return <CollectButton target={authStatus === 'checking' ? null : cafe} />;
}

function HeroPack(props: { isDimmed?: boolean; isAway?: boolean }) {
  return (
    <Pocket className={HERO_POCKET_CLASS}>
      <PackFront {...props} />
    </Pocket>
  );
}

function SearchByNameButton() {
  return (
    <Button
      variant="line"
      href={APP_PATHS.MAP_SEARCH()}
      text="카페 이름으로 찾기"
      customClassName="mt-2.5"
    />
  );
}

export interface INotice {
  title: string;
  description: string;
  /** 오류. 화면 낭독기가 바로 읽습니다 */
  isAlert?: boolean;
  children: ReactNode;
}

function Notice({ title, description, isAlert = false, children }: INotice) {
  return (
    <>
      <div
        role={isAlert ? 'alert' : undefined}
        className="mt-[18px] mb-6 text-center"
      >
        <p className="text-xl font-bold tracking-[-.015em]">{title}</p>
        <p className="mt-2 text-base text-ink-muted">{description}</p>
      </div>
      {children}
    </>
  );
}
