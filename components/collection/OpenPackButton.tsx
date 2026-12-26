'use client';

import {
  getCardBusyKey,
  usePackOpening,
} from '@/components/opening/PackOpeningProvider';
import Button from '@/components/shared/Button';
import type { ISupabaseCollectionCafe } from '@/types/supabase/collection';

export interface IOpenPackButton {
  card: ISupabaseCollectionCafe;
}

/** 미개봉 팩의 상세에 놓이는 '열기'. 거리와 위치 안내는 PackOpeningProvider가 맡습니다 */
export default function OpenPackButton({ card }: IOpenPackButton) {
  const { busyKey, busyLabel, openCard } = usePackOpening();

  const isBusy = busyKey === getCardBusyKey(card.id);

  return (
    <Button
      text="열기"
      isPending={isBusy}
      pendingText={busyLabel ?? undefined}
      onClick={() => openCard(card)}
    />
  );
}
