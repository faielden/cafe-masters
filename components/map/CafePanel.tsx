'use client';

import { useEffect, useRef } from 'react';
import { ArrowUpRight, Copy, Send, X } from 'lucide-react';
import BookmarkButton from '@/components/map/BookmarkButton';
import CafeCards from '@/components/map/CafeCards';
import { returnToMap } from '@/components/map/mapNavigation';
import CollectAction from '@/components/map/CollectAction';
import Button from '@/components/shared/Button';
import StateMessage from '@/components/shared/StateMessage';
import { useOpenedCafe } from '@/hooks/kakao-map/useMapPlaces';
import { useAuthStatus } from '@/hooks/ui/useAuthStatus';
import { useOverlay } from '@/hooks/ui/useOverlay';
import { APP_PATHS, EXTERNAL_PATHS } from '@/lib/paths';
import { useUserStore } from '@/stores/user';
import type { IPlace } from '@/types/shared/place';
import { copyText } from '@/utils/shared/detail';
import { formatDistance } from '@/utils/shared/geo';

const LINK_CLASS =
  'flex h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] bg-ground text-[14.5px] font-semibold whitespace-nowrap';
const LINK_ICON_CLASS = 'size-[17px] text-ink-muted';

function CafeLinks({ placeId, name, address }: IPlace) {
  const handleShare = async () => {
    const url = window.location.origin + APP_PATHS.MAP_DETAIL(placeId, name);
    /* 공유 창이 없는 브라우저에서는 주소를 복사합니다 */
    if (!navigator.share) return copyText(url);
    try {
      await navigator.share({ title: name, url });
    } catch {
      /* 공유 창을 그냥 닫아도 예외가 옵니다 */
    }
  };

  return (
    <div className="flex gap-2">
      <button type="button" onClick={handleShare} className={LINK_CLASS}>
        <Send aria-hidden strokeWidth={1.8} className={LINK_ICON_CLASS} />
        공유
      </button>
      <button
        type="button"
        onClick={() => copyText(address)}
        className={LINK_CLASS}
      >
        <Copy aria-hidden strokeWidth={1.8} className={LINK_ICON_CLASS} />
        주소 복사
      </button>
      <a
        href={EXTERNAL_PATHS.KAKAO_MAP_PLACE(placeId)}
        target="_blank"
        rel="noreferrer"
        className={LINK_CLASS}
      >
        <ArrowUpRight
          aria-hidden
          strokeWidth={1.8}
          className={LINK_ICON_CLASS}
        />
        카카오맵
      </a>
    </div>
  );
}

function PanelSkeleton() {
  return (
    <div
      role="status"
      aria-label="카페를 찾는 중"
      className="flex flex-col gap-3 px-5 py-5 motion-safe:animate-pulse"
    >
      <div className="h-6 w-1/2 rounded bg-pocket" />
      <div className="h-4 w-3/4 rounded bg-pocket" />
      <div className="mt-1 h-14 rounded-[10px] bg-pocket" />
      <div className="h-11 rounded-[10px] bg-pocket" />
    </div>
  );
}

/** 카페를 찾지 못했을 때. 이름이 없는 옛 북마크 주소는 로그인해야 찾을 수 있습니다 */
function MissingCafe() {
  const isSignedOut = useAuthStatus() === 'signedOut';

  return (
    <StateMessage
      title="카페를 찾지 못했습니다"
      description={
        isSignedOut
          ? '내 북마크나 컬렉션에 있는 카페라면 로그인한 후 볼 수 있습니다.'
          : '카카오맵에서 없어졌거나 이름이 바뀐 카페입니다.'
      }
    >
      {isSignedOut && <Button href={APP_PATHS.SIGNIN} text="로그인" />}
      <Button variant="line" text="지도 보기" onClick={returnToMap} />
    </StateMessage>
  );
}

/**
 * 고른 카페의 패널
 * @description 휴대폰에서는 지도 아래에, 데스크톱에서는 핀 옆에 놓입니다. 여백과 바탕은 놓는 곳이 정합니다.
 */
export default function CafePanel() {
  const { cafe, isPending, isError, refetch } = useOpenedCafe();
  const isAdmin = useUserStore(state => state.isAdmin);
  const { openOverlay } = useOverlay();

  const panelRef = useRef<HTMLDivElement>(null);
  const placeId = cafe?.place.placeId;

  /* 목록에서 키보드로 고르면 패널로 이어집니다. 목록이 닫혀 초점이 사라졌을 때도 같습니다.
     핀에서 고르면 패널이 바로 다음 순서이므로 핀에 둡니다 */
  useEffect(() => {
    const active = document.activeElement;
    const isLost = active === document.body;
    const isFromList = !!active?.matches('li button:focus-visible');
    if (!placeId || !(isLost || isFromList)) return;

    panelRef.current?.focus({ preventScroll: true });
    return () => {
      /* 패널이 닫혀 초점이 사라졌으면 고르던 줄로 돌아갑니다 */
      if (isFromList && document.activeElement === document.body)
        (active as HTMLElement).focus();
    };
  }, [placeId]);

  useEffect(() => {
    const handleKeyDown = ({ key }: KeyboardEvent) => {
      /* 위에 뜬 창이 있으면 그 창만 닫힙니다 */
      if (key === 'Escape' && !document.querySelector('dialog[open]'))
        returnToMap();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!cafe) {
    if (isPending) return <PanelSkeleton />;
    if (isError)
      return (
        <StateMessage
          title="카페를 불러오지 못했습니다"
          description="네트워크 연결을 확인하고 다시 시도해 주세요."
          onRetryAction={refetch}
        />
      );
    return <MissingCafe />;
  }

  const { place, cards, isBookmarked, isRecommended, categories, distance } =
    cafe;

  return (
    <div
      ref={panelRef}
      role="group"
      aria-label={place.name}
      tabIndex={-1}
      className="flex flex-col gap-3.5 px-5 pt-[18px] pb-3.5 outline-none"
    >
      <div className="-mr-2.5 flex items-start">
        <div className="min-w-0 flex-1 pr-1">
          <h2 className="text-xl leading-snug font-bold tracking-[-.015em]">
            {place.name}
          </h2>
          <p className="mt-0.5 text-[15px] text-ink-muted">
            {place.address}
            {distance !== null && `, 여기서 ${formatDistance(distance)}`}
          </p>
        </div>
        <BookmarkButton place={place} isBookmarked={isBookmarked} />
        {/* 휴대폰에서는 위의 손잡이로 닫습니다 */}
        <button
          type="button"
          aria-label="카페 패널 닫기"
          onClick={returnToMap}
          className="hidden size-11 shrink-0 cursor-pointer items-center justify-center text-ink-muted md:flex"
        >
          <X aria-hidden strokeWidth={1.8} />
        </button>
      </div>

      {cards.length > 0 && <CafeCards cards={cards} distance={distance} />}

      {categories.length > 0 && (
        <ul aria-label="분위기" className="flex flex-wrap gap-2">
          {categories.map(category => (
            <li
              key={category}
              className="rounded-lg bg-pocket px-3 py-1.5 text-[14.5px] font-semibold"
            >
              {category}
            </li>
          ))}
        </ul>
      )}

      <CollectAction place={place} cards={cards} distance={distance} />

      {isAdmin && !isRecommended && (
        <button
          type="button"
          onClick={() => openOverlay('recommend')}
          className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-[10px] border-[1.5px] border-dashed border-hair text-[15px] font-[650]"
        >
          추천에 추가
          <span className="text-[12.5px] font-semibold text-ink-muted">
            관리자에게만 보임
          </span>
        </button>
      )}

      <CafeLinks {...place} />
    </div>
  );
}
