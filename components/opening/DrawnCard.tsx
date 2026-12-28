'use client';

import { useEffect, useRef } from 'react';
import Button from '@/components/shared/Button';
import CafeCard from '@/components/shared/card/CafeCard';
import Facets from '@/components/shared/Facets';
import { MATERIAL_LABELS } from '@/utils/shared/card';
import type { ICardFace } from '@/utils/shared/cardFace';
import {
  LABRADORITE_MATERIAL,
  LABRADORITE_STACK_ORDINAL,
  MATERIAL_WEIGHTS,
  type DrawnMaterial,
} from '@/utils/shared/material';

export interface IDrawnCardView {
  card: ICardFace;
  /** '컬렉션에 꽂기' */
  onPlaceAction: () => void;
  /** '별점과 코멘트 남기기' */
  onRecordAction: () => void;
}

const ORDINALS = ['첫', '두', '세', '네', '다섯', '여섯', '일곱'];

/** 라브라도라이트는 확률로 뽑지 않습니다 */
const getOrigin = (material: DrawnMaterial): string =>
  material === LABRADORITE_MATERIAL
    ? `같은 카페에서 ${ORDINALS[LABRADORITE_STACK_ORDINAL - 1]} 번째로 뽑은 카드입니다`
    : `${MATERIAL_WEIGHTS[material]}% 확률로 나오는 카드입니다`;

/** 뽑은 카드. 아직 꽂기 전이라 포켓이 없습니다 */
export default function DrawnCard({
  card,
  onPlaceAction,
  onRecordAction,
}: IDrawnCardView) {
  const titleRef = useRef<HTMLHeadingElement>(null);

  /* 버튼에 초점을 두면, 스페이스를 거듭 눌러 뜯던 사용자가 결과를 보지 못하고 넘어갑니다 */
  useEffect(() => titleRef.current?.focus(), []);

  return (
    /* 하늘에서 결정면으로, 뜯은 팩에서 카드로 함께 바뀝니다 */
    <div className="relative size-full transition-opacity duration-500 motion-reduce:transition-none starting:opacity-0">
      <Facets material={card.material} className="absolute inset-0 size-full" />
      <div className="relative flex size-full flex-col overflow-y-auto wrap-break-word break-keep text-ink">
        <div className="m-auto flex w-full flex-col items-center px-[22px] py-6 text-center">
          {/* 낮은 화면에서도 버튼까지 한눈에 보이도록 화면 높이에 맞춰 줄입니다 */}
          <div className="w-[clamp(8rem,calc((100dvh-18.5rem)*10/14),15rem)]">
            <CafeCard {...card} isAnimated />
          </div>
          <h2
            ref={titleRef}
            tabIndex={-1}
            className="mt-[30px] font-dunggeunmo text-[30px] outline-none"
          >
            {MATERIAL_LABELS[card.material]}
          </h2>
          <p className="mt-0.5 text-base text-ink-muted">
            {getOrigin(card.material)}
          </p>
        </div>
        <div className="mx-auto w-full max-w-[390px] shrink-0 px-[22px] pb-[max(1.625rem,env(safe-area-inset-bottom))]">
          <Button text="컬렉션에 꽂기" onClick={onPlaceAction} />
          <Button
            variant="ghost"
            text="별점과 코멘트 남기기"
            onClick={onRecordAction}
            customClassName="mt-1.5"
          />
        </div>
      </div>
    </div>
  );
}
