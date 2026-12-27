'use client';

import type { MouseEvent, ReactNode } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Pencil } from 'lucide-react';
import Stars, { StarsInput } from '@/components/shared/Stars';
import { useUpdateCollectionCafe } from '@/hooks/supabase/collection';
import { cn } from '@/lib/cn';
import { APP_PATHS, EXTERNAL_PATHS } from '@/lib/paths';
import type { ISupabaseCollectionCafe } from '@/types/supabase/collection';
import { copyText } from '@/utils/shared/detail';
import { pushPath } from '@/utils/shared/navigation';

export interface ICardRecord {
  card: ISupabaseCollectionCafe;
  /** 데스크톱의 오른쪽 칸에서는 카페 이름과 함께 왼쪽으로 맞춥니다 */
  isLeftAligned?: boolean;
  /** 기록을 적는 동안. 별점을 여기서 바꾸면 입력 중인 값과 엇갈립니다 */
  isReadOnly?: boolean;
}

/** 카드에 적은 기록. 비어 있는 항목은 자리를 만들지 않습니다 */
export default function CardRecord({
  card,
  isLeftAligned = false,
  isReadOnly = false,
}: ICardRecord) {
  return (
    <div
      className={cn(
        'flex flex-col',
        isLeftAligned ? 'items-start' : 'items-center text-center',
      )}
    >
      {isReadOnly ? (
        <Stars ratings={card.ratings ?? 0} />
      ) : (
        <RatingInput card={card} isLeftAligned={isLeftAligned} />
      )}

      {card.comment && (
        <p className="mt-3 max-w-full text-lg leading-normal font-[550] whitespace-pre-line">
          {card.comment}
        </p>
      )}

      {!!card.categories?.length && (
        <ul
          aria-label="분위기"
          className={cn(
            'mt-3.5 flex flex-wrap gap-[7px]',
            !isLeftAligned && 'justify-center',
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
        <span className="min-w-0 wrap-break-word">{card.address}</span>
        <span className="shrink-0 text-[15px] text-ink-muted">주소 복사</span>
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
        {/* 그림의 오른쪽에 빈 자리가 있어 그만큼 내야 '주소 복사'의 끝과 맞아 보입니다 */}
        <ArrowUpRight
          aria-hidden
          className="-mr-[5px] size-[19px] shrink-0 text-ink-muted"
        />
      </a>
    </>
  );
}

/** 기록 화면을 여는 버튼. 휴대폰에서는 별점을 매기면 제목 줄의 '수정'이 대신합니다 */
function EditButton({ card }: Pick<ICardRecord, 'card'>) {
  return (
    <button
      type="button"
      onClick={() => pushPath(APP_PATHS.COLLECTION_RECORD(card.id))}
      className="flex h-11 shrink-0 cursor-pointer items-center gap-1.5 text-[15px] font-semibold text-ink-muted"
    >
      <Pencil aria-hidden className="size-[17px]" />
      {card.ratings || card.comment ? '기록 수정' : '코멘트 남기기'}
    </button>
  );
}

/** 누르는 즉시 저장하는 별점 */
function RatingInput({
  card,
  isLeftAligned,
}: Required<Pick<ICardRecord, 'card' | 'isLeftAligned'>>) {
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
      <div
        className={cn(
          isLeftAligned && 'flex w-full flex-wrap items-center justify-between',
        )}
      >
        <div onClick={handleClick}>
          <StarsInput
            ariaLabel="별점"
            value={card.ratings ?? 0}
            onChangeAction={handleRate}
            className={cn(
              '[&_svg]:transition-[width,height] motion-reduce:[&_svg]:transition-none',
              hasRatings && '[&_svg]:size-[30px]',
              isLeftAligned && (hasRatings ? '-ml-[9px]' : '-ml-1'),
            )}
          />
        </div>
        {isLeftAligned && <EditButton card={card} />}
      </div>

      {!hasRatings && (
        <>
          <p className="mt-2 text-ink-muted">
            별점을 매기면 카드에 광이 납니다
          </p>
          {!isLeftAligned && <EditButton card={card} />}
        </>
      )}
    </>
  );
}
