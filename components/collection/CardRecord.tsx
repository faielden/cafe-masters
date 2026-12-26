'use client';

import type { MouseEvent, ReactNode } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import Button from '@/components/shared/Button';
import Stars, { StarsInput } from '@/components/shared/Stars';
import { useUpdateCollectionCafe } from '@/hooks/supabase/collection';
import { cn } from '@/lib/cn';
import { APP_PATHS, EXTERNAL_PATHS } from '@/lib/paths';
import type { ISupabaseCollectionCafe } from '@/types/supabase/collection';
import { copyText } from '@/utils/shared/detail';
import { pushPath } from '@/utils/shared/navigation';

export interface ICardRecord {
  card: ISupabaseCollectionCafe;
  /** 큰 카드 옆에 놓일 때(1201px부터) 왼쪽으로 맞춥니다 */
  isBeside?: boolean;
  /** 기록을 적는 동안. 별점을 여기서 바꾸면 입력 중인 값과 엇갈립니다 */
  isReadOnly?: boolean;
}

/** 카드에 적은 기록. 비어 있는 항목은 자리를 만들지 않습니다 */
export default function CardRecord({
  card,
  isBeside = false,
  isReadOnly = false,
}: ICardRecord) {
  return (
    <div
      className={cn(
        'flex flex-col items-center text-center',
        isBeside && 'lg:items-start lg:text-left',
      )}
    >
      {isReadOnly ? (
        <Stars ratings={card.ratings ?? 0} />
      ) : (
        <RatingInput card={card} isBeside={isBeside} />
      )}

      {card.comment && (
        <p className="mt-3 max-w-full px-2 text-lg leading-normal font-[550] whitespace-pre-line lg:px-0">
          {card.comment}
        </p>
      )}

      {!!card.categories?.length && (
        <ul
          aria-label="분위기"
          className={cn(
            'mt-3.5 flex flex-wrap justify-center gap-[7px]',
            isBeside && 'lg:justify-start',
          )}
        >
          {card.categories.map(category => (
            <li
              key={category}
              className="rounded-lg bg-pocket px-[11px] py-[5px] text-[14.5px] font-semibold"
            >
              {category}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-[18px] w-full border-b border-line text-left">
        {card.eaten_menus && (
          <dl className="grid grid-cols-[88px_1fr] border-t border-line py-[13px]">
            <dt className="text-[15px] text-ink-muted">먹은 메뉴</dt>
            <dd className="font-[550]">{card.eaten_menus}</dd>
          </dl>
        )}
        <CardLinks card={card} />
      </div>
    </div>
  );
}

const ROW =
  'flex w-full min-h-[54px] cursor-pointer items-center justify-between gap-3 border-t border-line py-2 text-left text-[16.5px] font-semibold';

/** 주소 복사와 지도로 가는 링크. 미개봉 팩도 씁니다 */
export function CardLinks({
  card,
}: {
  card: ISupabaseCollectionCafe;
}): ReactNode {
  return (
    <>
      <button
        type="button"
        onClick={() => void copyText(card.address)}
        className={ROW}
      >
        <span>
          {card.address}
          <span className="block text-sm font-medium text-ink-muted">
            주소 복사
          </span>
        </span>
      </button>
      <Link
        href={APP_PATHS.MAP_DETAIL(card.place_id, card.name)}
        className={ROW}
      >
        지도 탭에서 보기
      </Link>
      <a
        href={EXTERNAL_PATHS.KAKAO_MAP_PLACE(card.place_id)}
        target="_blank"
        rel="noreferrer"
        className={ROW}
      >
        카카오맵에서 보기
        <ArrowUpRight aria-hidden className="size-[19px] text-ink-muted" />
      </a>
    </>
  );
}

/** 누르는 즉시 저장하는 별점 */
function RatingInput({
  card,
  isBeside,
}: Required<Pick<ICardRecord, 'card' | 'isBeside'>>) {
  const { updateCollectionCafe } = useUpdateCollectionCafe();

  const hasRatings = !!card.ratings;

  /* 실패하면 훅이 안내하고, 화면은 저장된 별점으로 돌아갑니다 */
  const handleRate = (ratings: number) =>
    updateCollectionCafe({ id: card.id, cafe: { ratings } }).catch(() => {});

  /* 마우스로 누른 별에 초점이 남으면, 카드를 넘기려고 누른 좌우 방향키가 별점을 바꿉니다 */
  const handleClick = ({ detail }: MouseEvent) => {
    if (detail > 0) (document.activeElement as HTMLElement | null)?.blur();
  };

  return (
    <>
      <div onClick={handleClick}>
        <StarsInput
          ariaLabel="별점"
          value={card.ratings ?? 0}
          onChangeAction={handleRate}
          className={cn(
            '[&_svg]:transition-[width,height] motion-reduce:[&_svg]:transition-none',
            hasRatings && '[&_svg]:size-[30px]',
            isBeside && 'lg:-ml-1.5',
          )}
        />
      </div>

      {!hasRatings && (
        <>
          <p className="mt-2 text-ink-muted">
            별점을 매기면 카드에 광이 납니다
          </p>
          <Button
            variant="line"
            text="코멘트 남기기"
            customClassName="mt-[22px]"
            onClick={() => pushPath(APP_PATHS.COLLECTION_RECORD(card.id))}
          />
        </>
      )}
    </>
  );
}
