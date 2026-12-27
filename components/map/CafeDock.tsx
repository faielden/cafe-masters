'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import CafePanel from '@/components/map/CafePanel';
import { returnToMap } from '@/components/map/mapNavigation';
import SheetHandle from '@/components/map/SheetHandle';
import { useCoveredHeight } from '@/hooks/kakao-map/useCoveredHeight';

/**
 * 지도 아래에 놓이는 카페 패널 (휴대폰)
 * @description 높이는 찾기·필터와 패널 사이에 고른 핀이 들어갈 만큼(14.5rem)을 남깁니다.
 * 낮은 화면에서 넘치는 내용은 안에서 스크롤합니다.
 */
export default function CafeDock() {
  const dockRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [hasMore, setHasMore] = useState(false);
  useCoveredHeight(dockRef, 'bottom');

  /* 아래에 내용이 더 있는지. 카드나 분위기가 늦게 와서 길어지는 것도 봅니다 */
  useEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;

    const update = () =>
      setHasMore(
        scroller.scrollTop + scroller.clientHeight < scroller.scrollHeight - 1,
      );
    const observer = new ResizeObserver(update);
    observer.observe(scroller);
    if (scroller.firstElementChild)
      observer.observe(scroller.firstElementChild);
    scroller.addEventListener('scroll', update, { passive: true });

    return () => {
      observer.disconnect();
      scroller.removeEventListener('scroll', update);
    };
  }, []);

  return (
    <section
      ref={dockRef}
      aria-label="카페"
      className="pointer-events-auto relative mt-auto flex max-h-[min(64dvh,calc(100dvh-var(--tabs-height)-14.5rem))] min-h-0 flex-col overflow-hidden rounded-t-[20px] bg-panel shadow-[0_-8px_26px_rgba(28,34,51,.2)] motion-safe:animate-sheet-up"
    >
      <SheetHandle
        ariaLabel="카페 패널 닫기"
        onClick={returnToMap}
        onSwipeAction={direction => {
          if (direction === 'down') returnToMap();
        }}
        /* 얇게 보이지만 누르는 영역은 패널의 제목 위까지 이어집니다 */
        className="-mb-7 h-11"
      />
      <div
        ref={scrollRef}
        className="min-h-0 overflow-y-auto overscroll-contain"
      >
        <div>
          <CafePanel />
        </div>
      </div>
      {hasMore && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 z-3 flex h-5 items-center justify-center bg-panel text-ink-muted"
        >
          <ChevronDown strokeWidth={1.8} className="size-5" />
        </div>
      )}
    </section>
  );
}
