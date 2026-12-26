'use client';

import Link from 'next/link';
import CardFace from '@/components/collection/CardFace';
import {
  getCardBusyKey,
  usePackOpening,
} from '@/components/opening/PackOpeningProvider';
import Pocket from '@/components/shared/card/Pocket';
import { cn } from '@/lib/cn';
import { APP_PATHS } from '@/lib/paths';
import type { ISupabaseCollectionCafe } from '@/types/supabase/collection';
import { MATERIAL_LABELS, type MaterialKey } from '@/utils/shared/card';

/** 고른 카드로 스크롤하거나 초점을 돌려줄 때 찾는 id */
export const getCardElementId = (id: number | string): string =>
  `collection-card-${id}`;

/** 세 장씩 꽂는 작은 칸 */
const SMALL_POCKET = 'rounded-[7px] p-[5px]';

export interface IBinderPage {
  cards: ISupabaseCollectionCafe[];
  /** 두 장씩 크게 꽂습니다. 비우면 세 장씩입니다 */
  isLarge?: boolean;
  /** 첫 칸이 '수집하러 가기'입니다 */
  hasNextSlot?: boolean;
  /** 카드가 적어도 이만큼은 칸을 보여 줍니다 */
  minSlots?: number;
  /** 데스크톱의 오른쪽에 크게 보이는 카드 */
  pickedId?: number;
  onPickAction: (card: ISupabaseCollectionCafe) => void;
}

/** 바인더의 한 묶음. 줄의 남는 칸은 빈 포켓입니다 */
export default function BinderPage({
  cards,
  isLarge = false,
  hasNextSlot = false,
  minSlots = 0,
  pickedId,
  onPickAction,
}: IBinderPage) {
  const columns = isLarge ? 2 : 3;
  const filled = cards.length + Number(hasNextSlot);
  const slots = Math.max(Math.ceil(filled / columns) * columns, minSlots);
  const pocketClass = isLarge ? undefined : SMALL_POCKET;

  return (
    <div
      className={cn(
        'grid px-[18px]',
        isLarge ? 'grid-cols-2 gap-2.5' : 'grid-cols-3 gap-[7px]',
      )}
    >
      {hasNextSlot && (
        <Pocket isEmpty className={pocketClass}>
          <p>
            다음 카드가
            <br />
            꽂힐 자리
          </p>
          <Link
            href={APP_PATHS.COLLECT}
            className="flex h-11 items-center rounded-[10px] bg-cta px-3 text-[14.5px] font-[650] text-cta-ink"
          >
            수집하러 가기
          </Link>
        </Pocket>
      )}

      {cards.map(card => (
        <CardButton
          key={card.id}
          card={card}
          isLarge={isLarge}
          isPicked={card.id === pickedId}
          onPickAction={onPickAction}
        />
      ))}

      {Array.from({ length: slots - filled }, (_, index) => (
        <div key={index} aria-hidden>
          <Pocket isEmpty className={pocketClass} />
        </div>
      ))}
    </div>
  );
}

export interface ICardButton
  extends Pick<IBinderPage, 'onPickAction'>,
    Required<Pick<IBinderPage, 'isLarge'>> {
  card: ISupabaseCollectionCafe;
  isPicked: boolean;
}

function CardButton({ card, isLarge, isPicked, onPickAction }: ICardButton) {
  const { busyKey, busyLabel } = usePackOpening();

  const isBusy = busyKey === getCardBusyKey(card.id) && !!busyLabel;

  return (
    <button
      type="button"
      id={getCardElementId(card.id)}
      aria-current={isPicked || undefined}
      aria-busy={isBusy || undefined}
      onClick={() => onPickAction(card)}
      className={cn(
        'relative block cursor-pointer scroll-my-12',
        isLarge ? 'rounded-[10px]' : 'rounded-[7px]',
      )}
    >
      <Pocket
        isPicked={isPicked}
        className={isLarge ? undefined : SMALL_POCKET}
      >
        <CardFace card={card} band={isLarge ? 'region' : 'rating'} />
      </Pocket>

      {/* 재질과 팩은 그림으로만 구분되므로 화면 낭독기에 따로 알립니다 */}
      <span className="sr-only">
        {card.material
          ? MATERIAL_LABELS[card.material as MaterialKey]
          : '미개봉 팩 열기'}
      </span>

      {isBusy && (
        <span className="absolute inset-x-[5px] top-1/2 -translate-y-1/2 bg-cta py-1.5 text-[13px] font-semibold text-cta-ink">
          {busyLabel}
        </span>
      )}
    </button>
  );
}
