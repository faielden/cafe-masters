'use client';

import type { Ref } from 'react';
import { useInView } from 'react-intersection-observer';
import BigCard from '@/components/collection/BigCard';
import CardRecord, { CardLinks } from '@/components/collection/CardRecord';
import OpenPackButton from '@/components/collection/OpenPackButton';
import PhotoDialog from '@/components/collection/PhotoDialog';
import Pocket from '@/components/shared/card/Pocket';
import ScreenHeader from '@/components/shared/ScreenHeader';
import { APP_PATHS } from '@/lib/paths';
import type { ISupabaseCollectionCafe } from '@/types/supabase/collection';
import { goBack, pushPath } from '@/utils/shared/navigation';

export interface ICardDetail {
  card: ISupabaseCollectionCafe;
  /** 기록에서 돌아왔을 때 초점을 받는 곳 */
  bodyRef: Ref<HTMLDivElement>;
}

/** 휴대폰의 카드 상세. 목록 위에 겹칩니다. 데스크톱에서는 CollectionStage가 대신합니다 */
export default function CardDetail({ card, bodyRef }: ICardDetail) {
  /* 카드에 적힌 이름이 화면 위로 지나가면 제목 줄에 이름이 나타납니다 */
  const { ref, inView } = useInView({ initialInView: true });

  return (
    <>
      <ScreenHeader
        title={inView ? undefined : card.name}
        onBackAction={() => goBack(APP_PATHS.COLLECTION)}
      >
        {card.material && !!card.ratings && (
          <button
            type="button"
            onClick={() => pushPath(APP_PATHS.COLLECTION_RECORD(card.id))}
            className="h-11 cursor-pointer px-3 text-[16.5px] font-[650]"
          >
            수정
          </button>
        )}
      </ScreenHeader>

      <div
        ref={bodyRef}
        role="group"
        aria-label={card.name}
        tabIndex={-1}
        className="min-h-0 flex-1 overflow-y-auto px-[22px] pt-1 pb-8 outline-none"
      >
        {inView && <h1 className="sr-only">{card.name}</h1>}
        <div ref={ref}>
          <Pocket className="mb-3 rounded-[14px] pt-4 pb-5">
            <div className="mx-auto w-[205px]">
              <BigCard card={card} />
            </div>
          </Pocket>
        </div>

        {card.material ? (
          <CardRecord card={card} />
        ) : (
          <>
            <OpenPackButton card={card} />
            <div className="mt-5 border-b border-line">
              <CardLinks card={card} />
            </div>
          </>
        )}
      </div>

      <PhotoDialog card={card} />
    </>
  );
}
