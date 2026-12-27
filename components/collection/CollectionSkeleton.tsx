'use client';

import { BigPocketSkeleton } from '@/components/collection/CardFallback';
import Pocket from '@/components/shared/card/Pocket';
import ScreenHeader from '@/components/shared/ScreenHeader';
import { usePathMatcher } from '@/hooks/ui/usePathMatcher';
import { cn } from '@/lib/cn';

/** 불러오는 중. 카드가 꽂힐 자리를 먼저 보여 줍니다. 휴대폰에서 카드를 바로 열었으면 큰 자리 하나입니다 */
export default function CollectionSkeleton() {
  const { detailId } = usePathMatcher();

  return (
    <>
      {detailId && (
        <div className="pt-15 md:hidden">
          <BigPocketSkeleton />
        </div>
      )}

      <div
        role="status"
        className={cn(
          'min-h-0 flex-1 overflow-hidden',
          detailId && 'hidden md:block',
        )}
      >
        <span className="sr-only">카드를 불러오는 중</span>
        <ScreenHeader title="컬렉션" />
        <div
          aria-hidden
          className="animate-pulse px-[18px] motion-reduce:animate-none"
        >
          <div className="mt-[90px] grid grid-cols-2 gap-2.5">
            {Array.from({ length: 4 }, (_, index) => (
              <Pocket key={index} isEmpty />
            ))}
          </div>
          <div className="mt-[42px] grid grid-cols-3 gap-[7px]">
            {Array.from({ length: 3 }, (_, index) => (
              <Pocket key={index} isEmpty className="rounded-[7px] p-[5px]" />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
