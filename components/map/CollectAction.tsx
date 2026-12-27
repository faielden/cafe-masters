'use client';

import {
  getPlaceBusyKey,
  usePackOpening,
} from '@/components/opening/PackOpeningProvider';
import Button from '@/components/shared/Button';
import type { IMapPlace } from '@/hooks/kakao-map/useMapPlaces';
import { useCollectionCafes } from '@/hooks/supabase/collection';
import { useAuthStatus } from '@/hooks/ui/useAuthStatus';
import { useToday } from '@/hooks/ui/useToday';
import { isDrawnToday } from '@/utils/shared/card';
import { COLLECT_RADIUS_M } from '@/utils/shared/geo';
import { APP_PATHS } from '@/lib/paths';

/** 패널의 수집 버튼. 200m 안이면 바로 뽑고, 멀거나 위치를 모르면 미개봉 팩으로 담습니다 */
export default function CollectAction({
  place,
  cards,
  distance,
}: Pick<IMapPlace, 'place' | 'cards' | 'distance'>) {
  const authStatus = useAuthStatus();
  const { isFetching } = useCollectionCafes();
  const today = useToday();
  const { busyKey, busyLabel, collectCafe, saveSealedPack } = usePackOpening();

  if (authStatus === 'signedOut')
    return <Button href={APP_PATHS.SIGNIN} text="로그인하고 수집하기" />;

  const isNearby = distance !== null && distance <= COLLECT_RADIUS_M;
  const isDone = isNearby && cards.some(card => isDrawnToday(card, today));
  const isBusy = busyKey === getPlaceBusyKey(place.placeId);

  const getHint = () => {
    if (isDone) return '오늘 수집했습니다. 내일 다시 뽑을 수 있습니다';
    if (!isNearby) return `카페 ${COLLECT_RADIUS_M}m 안에 가면 열 수 있습니다`;
    return null;
  };
  const hint = getHint();

  return (
    /* 낮은 화면에서 패널의 내용이 넘쳐도 이 버튼은 아래에 붙어 항상 보입니다 */
    <div className="sticky bottom-5 z-2 bg-panel shadow-[0_-10px_10px_-2px_var(--panel)] md:static md:shadow-none">
      <Button
        /* 이미 모은 카페에서는 모은 카드가 먼저 보이게 합니다 */
        variant={!isNearby && cards.length ? 'line' : 'default'}
        text={isNearby ? '수집하기' : '미개봉 팩으로 담기'}
        isPending={isBusy}
        pendingText={busyLabel ?? undefined}
        /* 카드 목록을 읽는 동안에는 오늘 뽑았는지 알 수 없습니다 */
        disabled={
          isDone ||
          authStatus === 'checking' ||
          isFetching ||
          (!!busyKey && !isBusy)
        }
        onClick={() => (isNearby ? collectCafe : saveSealedPack)(place)}
      />
      {hint && (
        <p className="mt-2.5 text-center text-[14.5px] text-ink-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
