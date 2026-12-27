'use client';

import Link from 'next/link';
import {
  getCardBusyKey,
  usePackOpening,
} from '@/components/opening/PackOpeningProvider';
import CafeCard from '@/components/shared/card/CafeCard';
import SealedPack from '@/components/shared/card/SealedPack';
import type { IMapPlace } from '@/hooks/kakao-map/useMapPlaces';
import { APP_PATHS } from '@/lib/paths';
import { getCardDate } from '@/utils/shared/card';
import { formatCollectedDate } from '@/utils/shared/date';
import { COLLECT_RADIUS_M } from '@/utils/shared/geo';

/** 패널에 놓는 모은 카드. 누르면 상세로 가고, 미개봉 팩은 엽니다 */
export default function CafeCards({
  cards,
  distance,
}: Pick<IMapPlace, 'cards' | 'distance'>) {
  const { busyKey, busyLabel, openCard } = usePackOpening();

  const isOpening = cards.some(({ id }) => busyKey === getCardBusyKey(id));

  return (
    <div className="flex items-center gap-4">
      <p role="status" className="shrink-0 text-[15.5px] font-[650]">
        {isOpening ? busyLabel : `모은 카드 ${cards.length}장`}
      </p>
      {/* 카드가 많으면 옆으로 밉니다. 그림자가 잘리지 않게 위아래를 띄웁니다 */}
      <div className="-my-2 min-w-0 flex-1 overflow-x-auto overscroll-x-contain py-2 [scrollbar-width:none]">
        <ul className="ml-auto flex w-max gap-[9px]">
          {cards.map(card => (
            <li key={card.id} className="w-[66px]">
              {card.material ? (
                <Link
                  href={APP_PATHS.COLLECTION_DETAIL(card.id)}
                  aria-label={`${formatCollectedDate(getCardDate(card))} 카드 보기`}
                  className="block"
                >
                  <CafeCard
                    name={card.name}
                    address={card.address}
                    date={getCardDate(card)}
                    material={card.material}
                    ratings={card.ratings}
                    band="date"
                  />
                </Link>
              ) : (
                <button
                  type="button"
                  aria-label="미개봉 팩 열기"
                  disabled={!!busyKey}
                  onClick={() => openCard(card)}
                  className="block w-full cursor-pointer disabled:cursor-not-allowed"
                >
                  <SealedPack
                    isDimmed={distance === null}
                    isAway={distance !== null && distance > COLLECT_RADIUS_M}
                  />
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
