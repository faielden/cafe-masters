'use client';

import CardFace from '@/components/collection/CardFace';
import { openOverlay } from '@/hooks/ui/useOverlay';
import type { ISupabaseCollectionCafe } from '@/types/supabase/collection';

export interface IBigCard {
  card: ISupabaseCollectionCafe;
  /** 기록을 적는 동안에는 저장하지 않은 사진이 보이므로 원본을 열지 않습니다 */
  isReadOnly?: boolean;
}

/** 크게 보는 카드. 별점이 있으면 깜빡이고, 사진이 있으면 눌러서 원본을 엽니다 */
export default function BigCard({ card, isReadOnly = false }: IBigCard) {
  const face = <CardFace card={card} isAnimated />;

  if (!card.image || isReadOnly) return face;

  return (
    <button
      type="button"
      aria-label={`${card.name} 사진 원본 보기`}
      onClick={() => openOverlay('photo')}
      className="block w-full cursor-zoom-in"
    >
      {face}
    </button>
  );
}
