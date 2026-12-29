'use client';

import { useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { useViewportSize } from '@/hooks/ui/useViewportSize';
import { cn } from '@/lib/cn';
import {
  CAFE_CELL,
  drawCafeInterior,
  type TCafeTime,
} from '@/utils/shared/cafeInterior';
import { getPackLayout } from '@/utils/shared/packLayout';

const subscribeTime = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributeFilter: ['data-theme', 'data-sky'],
  });
  return () => observer.disconnect();
};

/** 하늘과 같은 시간대. 다크 테마는 시간과 상관없이 밤입니다 */
const getTime = (): TCafeTime => {
  const { theme, sky } = document.documentElement.dataset;
  return theme === 'dark' ? 'night' : ((sky as TCafeTime) ?? 'day');
};

/** 닫기 버튼의 높이와 그 아래의 여백(px) */
const CLOSE_BUTTON_HEIGHT = 50;

/** 팩의 가장 낮은 모서리가 테이블의 뒤쪽 끝보다 이만큼(px) 앞으로 나와야 위에 놓여 보입니다 */
const PACK_DEPTH = 10;

export interface ICafeInterior {
  /** 뜯기 시작한 후. 금과 호박 카드가 책장의 주황에 묻히지 않습니다. 더 어두우면 흑요석이 묻힙니다 */
  isDimmed: boolean;
  className?: string;
}

/**
 * 팩을 뜯는 화면의 카페 실내
 * @description 칸 하나를 1px로 그린 캔버스를 키웁니다. 이미지로 만들면 화면 비율마다 다른 팩의 자리에 테이블을 맞출 수
 * 없습니다. 칸으로 잰 크기나 시간대가 바뀔 때만 다시 그립니다. 캔버스를 쓸 수 없으면 어두운 바탕만 보입니다.
 */
export default function CafeInterior({ isDimmed, className }: ICafeInterior) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { width, height } = useViewportSize();
  const time = useSyncExternalStore<TCafeTime>(
    subscribeTime,
    getTime,
    () => 'day',
  );

  const { pack } = getPackLayout(width, height);
  const columns = Math.ceil(width / CAFE_CELL);
  const rows = Math.ceil(height / CAFE_CELL);
  const packX = Math.round(pack.centerX / CAFE_CELL);
  const packHalfWidth = Math.round(pack.width / 2 / CAFE_CELL);
  const tableY = Math.round((pack.bottom - PACK_DEPTH) / CAFE_CELL);

  useLayoutEffect(() => {
    const wrapper = wrapperRef.current;
    const context = canvasRef.current?.getContext('2d');
    /* 크기가 0이면 ImageData가 예외를 던집니다 */
    if (!wrapper || !context || !columns || !rows) return;

    const closeButtonTop = parseFloat(getComputedStyle(wrapper).paddingTop);
    const minCeilingHeight = Math.ceil(
      (closeButtonTop + CLOSE_BUTTON_HEIGHT) / CAFE_CELL,
    );

    context.canvas.width = columns;
    context.canvas.height = rows;
    context.putImageData(
      drawCafeInterior({
        columns,
        rows,
        time,
        packX,
        packHalfWidth,
        tableY,
        minCeilingHeight,
      }),
      0,
      0,
    );
  }, [columns, rows, time, packX, packHalfWidth, tableY]);

  return (
    <div
      ref={wrapperRef}
      aria-hidden
      /* 위 여백은 OpeningStage의 닫기 버튼과 같은 자리입니다. 안전 영역을 읽는 데만 씁니다 */
      className={cn(
        'pointer-events-none overflow-hidden bg-[#14161d] pt-[max(14px,env(safe-area-inset-top))]',
        className,
      )}
    >
      <canvas
        ref={canvasRef}
        className="absolute top-0 left-0 max-w-none [image-rendering:pixelated]"
        style={{ width: columns * CAFE_CELL, height: rows * CAFE_CELL }}
      />
      <div
        className={cn(
          'absolute inset-0 bg-black transition-opacity duration-300 motion-reduce:transition-none',
          isDimmed ? 'opacity-30' : 'opacity-0',
        )}
      />
    </div>
  );
}
