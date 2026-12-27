'use client';

import BigCard from '@/components/collection/BigCard';
import CardFallback from '@/components/collection/CardFallback';
import CardRecord, { CardLinks } from '@/components/collection/CardRecord';
import OpenPackButton from '@/components/collection/OpenPackButton';
import PhotoDialog from '@/components/collection/PhotoDialog';
import Pocket from '@/components/shared/card/Pocket';
import TiltCard from '@/components/shared/card/TiltCard';
import { useCollectionCard } from '@/hooks/supabase/collection';
import { usePathMatcher } from '@/hooks/ui/usePathMatcher';
import { cn } from '@/lib/cn';
import { APP_PATHS } from '@/lib/paths';
import { useRecordStore } from '@/stores/record';
import {
  getCardDate,
  MATERIAL_LABELS,
  type MaterialKey,
} from '@/utils/shared/card';
import { formatCollectedDate } from '@/utils/shared/date';
import { pushPath } from '@/utils/shared/navigation';

/** 2026년 12월 25일 */
const formatLongDate = (isoDate: string): string => {
  const [year, month, day] = formatCollectedDate(isoDate).split('.');
  return `${year}년 ${Number(month)}월 ${Number(day)}일`;
};

const LAYOUT_CLASS =
  'mx-auto grid min-h-full max-w-[420px] content-center gap-7 px-6 py-8 lg:max-w-none lg:grid-cols-[minmax(0,408px)_minmax(0,420px)] lg:items-center lg:justify-center lg:gap-[clamp(2rem,4.5vw,4rem)] lg:px-10';
const CARD_CLASS = 'mx-auto w-full max-w-[340px] lg:max-w-none';
const POCKET_CLASS = 'rounded-[22px] px-[8.3%] pt-[7.4%] pb-[9.3%]';

/** 불러오는 중. 카드가 놓일 자리만 먼저 보여 줍니다. 좁은 폭에서는 기록이 아래로 이어져 카드가 위에 붙습니다 */
function StageSkeleton() {
  return (
    <div
      role="status"
      className={cn(LAYOUT_CLASS, 'content-start lg:content-center')}
    >
      <span className="sr-only">카드를 불러오는 중</span>
      <div
        className={cn(CARD_CLASS, 'animate-pulse motion-reduce:animate-none')}
      >
        <Pocket isEmpty className={POCKET_CLASS} />
      </div>
    </div>
  );
}

/**
 * 데스크톱의 오른쪽 칸. 고른 카드를 크게 보여 줍니다
 * @description 주소에 카드가 없으면 가장 최근에 뽑은 카드입니다. 기록을 적는 동안에는 왼쪽에서 고른 별점과
 * 사진이 바로 보입니다. 기록은 1201px부터 카드 옆에, 그보다 좁으면 카드 아래에 놓입니다.
 */
export default function CollectionStage() {
  const { detailId, isCollectionRecord } = usePathMatcher();
  const { card, isPending, isError, refetch } = useCollectionCard(detailId);
  const draft = useRecordStore(state => state.draft);

  if (isPending) return <StageSkeleton />;

  if (!card)
    return (
      <div className="flex h-full flex-col justify-center">
        {detailId ? (
          <CardFallback
            isPending={false}
            isError={isError}
            onRetryAction={() => void refetch()}
          />
        ) : (
          <div className="mx-auto w-full max-w-[408px] px-[22px]">
            <Pocket isEmpty className="rounded-[22px] p-0">
              <p className="text-lg">
                다음 카드가
                <br />
                꽂힐 자리
              </p>
            </Pocket>
          </div>
        )}
      </div>
    );

  const shownCard =
    draft?.cardId === card.id
      ? { ...card, ratings: draft.ratings, image: draft.image }
      : card;
  const { material } = card;

  return (
    <div key={card.id} className="h-full overflow-y-auto">
      <div className={LAYOUT_CLASS}>
        <div className={CARD_CLASS}>
          <TiltCard hasLight={!!material} className={POCKET_CLASS}>
            <BigCard card={shownCard} isReadOnly={isCollectionRecord} />
          </TiltCard>
        </div>

        <div className="min-w-0">
          <header className="mb-3 flex items-start justify-between gap-4 lg:mb-[18px]">
            <div className="min-w-0">
              <h2 className="text-[28px] leading-[1.3] font-bold tracking-[-.02em]">
                {card.name}
              </h2>
              <p className="mt-1 text-[16.5px] text-ink-muted">
                {formatLongDate(getCardDate(card))},{' '}
                {material ? MATERIAL_LABELS[material as MaterialKey] : '미개봉'}
              </p>
            </div>
            {material && !!card.ratings && !isCollectionRecord && (
              <button
                type="button"
                onClick={() => pushPath(APP_PATHS.COLLECTION_RECORD(card.id))}
                className="h-11 shrink-0 cursor-pointer rounded-[10px] px-4 font-[650] ring-[1.5px] ring-hair ring-inset"
              >
                수정
              </button>
            )}
          </header>

          {material ? (
            <CardRecord
              card={shownCard}
              isLeftAligned
              isReadOnly={isCollectionRecord}
            />
          ) : (
            <>
              <OpenPackButton card={card} />
              <div className="mt-5 border-b border-line">
                <CardLinks card={card} />
              </div>
            </>
          )}
        </div>
      </div>

      <PhotoDialog card={card} />
    </div>
  );
}
