'use client';

import Button from '@/components/shared/Button';
import {
  getPlaceBusyKey,
  ICollectTarget,
  usePackOpening,
} from '@/components/opening/PackOpeningProvider';

/**
 * '수집하기' 버튼
 * @description 누르면 위치를 확인하고 저장한 후 개봉 화면으로 이어집니다. 200m 안에서만 씁니다.
 * 진행 중에는 앱 전체에서 다른 시도를 막습니다.
 * @param target 수집할 카페. 아직 누르면 안 될 때는 null을 넘깁니다
 */
export default function CollectButton({
  target,
}: {
  target: ICollectTarget | null;
}) {
  const { busyKey, busyLabel, collectCafe } = usePackOpening();

  const isMine = !!target && busyKey === getPlaceBusyKey(target.placeId);

  return (
    <Button
      dataTestId="button-collect"
      text="수집하기"
      pendingText={busyLabel ?? undefined}
      isPending={isMine}
      disabled={!target || (busyKey !== null && !isMine)}
      onClick={() => {
        if (target) collectCafe(target);
      }}
    />
  );
}
