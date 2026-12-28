'use client';

import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, X } from 'lucide-react';
import LazyPackOpeningViewer from '@/components/opening/LazyPackOpeningViewer';
import PackFront from '@/components/opening/PackFront';
import { ErrorBoundaryWrapper } from '@/components/shared/ErrorBoundaryWrapper';
import { useViewportSize } from '@/hooks/ui/useViewportSize';
import { cn } from '@/lib/cn';
import type { ICardFace } from '@/utils/shared/cardFace';
import { getPackLayout } from '@/utils/shared/packLayout';

export interface IOpeningStage {
  card: ICardFace;
  /** 뜯기 시작했는지. 처음으로 되돌리면 false입니다 */
  isTearing: boolean;
  onTearAction: (isTearing: boolean) => void;
  /** 끝까지 뜯었거나, 건너뛰었거나, 연출을 불러오지 못했을 때. 결과 화면으로 넘어갑니다 */
  onRevealAction: () => void;
  onCloseAction: () => void;
}

/** 이 시간 안에 준비되지 않으면 연출을 불러오지 못한 것으로 봅니다. 요청이 오류 없이 멈춰도 갇히지 않습니다 */
const READY_TIMEOUT_MS = 8_000;

/**
 * 팩을 뜯는 화면
 * @description 3D 청크와 파일을 받는 동안에는 팩 앞면 이미지를 보여 줍니다. 건너뛰기와 닫기는 이때도 있습니다.
 */
export default function OpeningStage({
  card,
  isTearing,
  onTearAction,
  onRevealAction,
  onCloseAction,
}: IOpeningStage) {
  const [isReady, setIsReady] = useState(false);

  const { width, height } = useViewportSize();
  const { pack } = getPackLayout(width, height);

  useEffect(() => {
    if (isReady) return;
    const timeout = setTimeout(onRevealAction, READY_TIMEOUT_MS);
    return () => clearTimeout(timeout);
  }, [isReady, onRevealAction]);

  return (
    <div className="on-cafe relative size-full text-ink">
      <ErrorBoundaryWrapper
        featureName="카드팩 개봉"
        message="개봉 연출을 불러오지 못했습니다"
        onError={onRevealAction}
      >
        {/* 준비되기 전에 그려진 장면이 팩 이미지와 겹쳐 보이지 않게 숨깁니다 */}
        <div className={cn('relative size-full', !isReady && 'invisible')}>
          <LazyPackOpeningViewer
            card={card}
            isReady={isReady}
            onReadyAction={() => setIsReady(true)}
            onTearAction={onTearAction}
            onCompleteAction={onRevealAction}
          />
        </div>
      </ErrorBoundaryWrapper>

      {!isReady && (
        <div role="status">
          <span className="sr-only">팩을 준비하는 중입니다</span>
          {/* 3D 팩이 나타날 자리와 크기에 맞춥니다 */}
          <div
            className="absolute -translate-x-1/2 -translate-y-full"
            style={{ left: pack.centerX, top: pack.bottom, width: pack.width }}
          >
            <PackFront />
            <i
              aria-hidden
              className="absolute inset-0 bg-[linear-gradient(108deg,transparent_30%,rgba(255,255,255,.3)_46%,transparent_62%)] motion-safe:animate-pulse"
            />
          </div>
        </div>
      )}

      {/* 안내와 버튼의 자리는 px입니다. 카페의 테이블과 천장도 px로 놓여, rem으로 두면 글자를 키울 때 어긋납니다 */}
      {isReady && !isTearing && (
        <p className="pointer-events-none absolute inset-x-0 bottom-[calc(max(22px,env(safe-area-inset-bottom))+56px)] text-center text-lg font-[650]">
          {/* 화면 폭이 아니라 손으로 미는 기기인지로 나눕니다. 태블릿은 폭이 데스크톱과 같습니다 */}
          <span className="hidden flex-col items-center gap-2 pointer-coarse:flex">
            <ArrowUp
              aria-hidden
              strokeWidth={1.8}
              className="size-[30px] motion-safe:animate-bounce"
            />
            위로 밀어 팩을 뜯으세요
          </span>
          {/* 좁은 창에서 글자를 키워도 한 줄이게 합니다. 두 줄이면 테이블의 윗면까지 올라갑니다 */}
          <span className="flex flex-col items-center gap-2 text-[length:min(1.125rem,7.8vw)] pointer-coarse:hidden">
            <ArrowDown
              aria-hidden
              strokeWidth={1.8}
              className="size-[30px] motion-safe:animate-bounce"
            />
            아래로 스크롤해 팩을 뜯으세요
          </span>
        </p>
      )}

      <button
        type="button"
        onClick={onRevealAction}
        className="absolute bottom-[max(22px,env(safe-area-inset-bottom))] left-1/2 h-[48px] -translate-x-1/2 cursor-pointer px-5 text-base font-semibold whitespace-nowrap text-ink-muted"
      >
        건너뛰기
      </button>
      <button
        type="button"
        aria-label="개봉 화면 닫기"
        onClick={onCloseAction}
        className="absolute top-[max(14px,env(safe-area-inset-top))] right-[14px] flex size-[44px] cursor-pointer items-center justify-center md:right-[24px]"
      >
        <X aria-hidden strokeWidth={1.8} />
      </button>
    </div>
  );
}
