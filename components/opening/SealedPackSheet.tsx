'use client';

import { useEffect, useRef } from 'react';
import {
  getCardBusyKey,
  usePackOpening,
} from '@/components/opening/PackOpeningProvider';
import LocateAgainButton from '@/components/opening/LocateAgainButton';
import BottomSheet from '@/components/shared/BottomSheet';
import Button from '@/components/shared/Button';
import SealedPack from '@/components/shared/card/SealedPack';
import {
  LocationFailure,
  LocationReason,
} from '@/components/shared/LocationGuide';
import { useCollectionCafes } from '@/hooks/supabase/collection';
import { useAuthStatus } from '@/hooks/ui/useAuthStatus';
import { useCurrentLocation } from '@/hooks/ui/useCurrentLocation';
import { useOverlay } from '@/hooks/ui/useOverlay';
import { usePathMatcher } from '@/hooks/ui/usePathMatcher';
import { useRestoreFocus } from '@/hooks/ui/useRestoreFocus';
import { APP_PATHS, EXTERNAL_PATHS } from '@/lib/paths';
import type { ISupabaseCollectionCafe } from '@/types/supabase/collection';
import {
  COLLECT_RADIUS_M,
  formatDistance,
  getDistanceInMeters,
} from '@/utils/shared/geo';
import { replacePath } from '@/utils/shared/navigation';

/**
 * 미개봉 팩을 바로 열 수 없을 때의 창(?overlay=sealed&target=카드 ID)
 * @description 내용은 지금 위치에 따라 바뀝니다. 창을 연 채 200m 안으로 들어와도 저절로 열지 않습니다.
 */
export default function SealedPackSheet() {
  const { overlay, target, closeOverlay } = useOverlay();
  const { coords } = useCurrentLocation();
  const { collectionCafes, isPending } = useCollectionCafes();
  const authStatus = useAuthStatus();

  const isOpen = overlay === 'sealed';
  const isLoading = authStatus === 'checking' || isPending;
  const card = isOpen
    ? collectionCafes.find(
        ({ id, material }) => String(id) === target && !material,
      )
    : undefined;

  /* 이미 열었거나 없는 카드의 주소로 들어온 경우 */
  const isGone = isOpen && !isLoading && !card;
  useEffect(() => {
    if (isGone) closeOverlay();
  }, [isGone, closeOverlay]);

  const distance =
    card && coords
      ? getDistanceInMeters(coords, { lat: card.coordY, lng: card.coordX })
      : null;
  const isAway = distance !== null && distance > COLLECT_RADIUS_M;

  /* 위치를 얻으면 누른 버튼이 '팩 열기'나 '지도에서 보기'로 바뀝니다 */
  const infoRef = useRef<HTMLDivElement>(null);
  const step = distance === null ? 'location' : isAway ? 'away' : 'near';
  useRestoreFocus(infoRef, card ? step : null);

  return (
    <BottomSheet
      isOpen={isOpen && !isGone}
      onCloseAction={closeOverlay}
      title={isAway ? '아직 열 수 없는 팩입니다' : '미개봉 팩'}
      footer={
        card &&
        distance !== null && <SealedPackActions card={card} isAway={isAway} />
      }
    >
      {card ? (
        <>
          <div className="flex items-center gap-5 pt-2 pb-5">
            <div aria-hidden className="w-[95px] shrink-0">
              <SealedPack name={card.name} />
            </div>
            <div
              ref={infoRef}
              tabIndex={-1}
              className="min-w-0 text-[15px] text-ink-muted outline-none"
            >
              <p className="mb-2 text-[19px] leading-[1.35] font-bold text-ink">
                {card.name}
              </p>
              {distance !== null && <p>여기서 {formatDistance(distance)}</p>}
              <p>
                {distance === null || isAway
                  ? `카페 ${COLLECT_RADIUS_M}m 안에 가면 열 수 있습니다`
                  : '지금 열 수 있습니다'}
              </p>
            </div>
          </div>
          {distance === null && <LocationStep />}
        </>
      ) : (
        <p role="status" className="py-10 text-center text-ink-muted">
          팩을 불러오는 중입니다…
        </p>
      )}
    </BottomSheet>
  );
}

/** 위치를 아직 모를 때. 얻으면 이 자리가 거리와 버튼으로 바뀝니다 */
function LocationStep() {
  const { failure, hasAllowed } = useCurrentLocation();

  if (failure) return <LocationFailure />;
  if (!hasAllowed) return <LocationReason buttonText="내 위치 확인하기" />;
  return (
    <p role="status" className="py-4 text-center text-ink-muted">
      위치 확인 중…
    </p>
  );
}

function SealedPackActions({
  card,
  isAway,
}: {
  card: ISupabaseCollectionCafe;
  isAway: boolean;
}) {
  const { busyKey, busyLabel, openCard } = usePackOpening();
  const { closeOverlay } = useOverlay();
  const { isMapDetail, detailId } = usePathMatcher();
  /** 지도에서 이 카페의 패널을 연 채 누른 팩인지 */
  const isOnMap = isMapDetail && detailId === card.place_id;

  if (!isAway)
    return (
      <Button
        text="팩 열기"
        pendingText={busyLabel ?? undefined}
        isPending={busyKey === getCardBusyKey(card.id)}
        onClick={() => openCard(card)}
      />
    );

  return (
    <>
      {/* 창의 기록을 지도로 바꿉니다. 뒤로 가면 이 창이 아니라 창을 열기 전의 화면입니다.
          이미 그 카페의 패널 위라면 바꾸지 않고 창만 닫습니다. 같은 패널이 두 번 쌓입니다 */}
      <Button
        text="지도에서 보기"
        onClick={() =>
          isOnMap
            ? closeOverlay()
            : replacePath(APP_PATHS.MAP_DETAIL(card.place_id, card.name))
        }
      />
      <Button
        variant="ghost"
        href={EXTERNAL_PATHS.KAKAO_MAP_PLACE(card.place_id)}
        text="카카오맵에서 보기"
      />
      <LocateAgainButton />
    </>
  );
}
