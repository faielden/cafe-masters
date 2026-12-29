'use client';

import { Suspense, useEffect, useRef, type UIEvent } from 'react';
import { Canvas, invalidate } from '@react-three/fiber';
import { AgXToneMapping } from 'three';
import PackScene from '@/components/opening/PackScene';
import { cn } from '@/lib/cn';
import type { ICardFace } from '@/utils/shared/cardFace';

export interface IPackOpeningViewer {
  /** 서버가 뽑은 카드. 3D 카드의 앞면에 그립니다 */
  card: ICardFace;
  /** 팩과 카드 면이 준비됐는지. 그 전에는 스크롤을 막습니다 */
  isReady: boolean;
  /** 팩과 카드 면을 화면에 처음 그린 후 1회 */
  onReadyAction: () => void;
  /** 스크롤할 때마다. 처음으로 되돌리면 false입니다 */
  onTearAction: (isTearing: boolean) => void;
  /** 끝까지 뜯었을 때 1회 */
  onCompleteAction: () => void;
}

/**
 * 카드팩 개봉 뷰어
 * @description 스크롤 진행도가 곧 애니메이션 프레임입니다. 진행도의 출처는 스크롤 위치 하나뿐이고
 * ref로만 다룹니다. 스크롤할 때만 invalidate()하므로 손을 떼면 렌더도 멈춥니다.
 * 안내, 건너뛰기, 닫기, 불러오기 실패는 이 청크를 받지 못해도 동작해야 하므로 OpeningStage가 맡습니다.
 */
export default function PackOpeningViewer({
  card,
  isReady,
  onReadyAction,
  onTearAction,
  onCompleteAction,
}: IPackOpeningViewer) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const isCompletedRef = useRef(false);

  /* 방향키와 스페이스로도 뜯을 수 있게 합니다 */
  useEffect(() => {
    if (isReady) scrollRef.current?.focus({ preventScroll: true });
  }, [isReady]);

  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
    const scrollable = scrollHeight - clientHeight;
    /* scrollHeight는 정수로 반올림되고 scrollTop은 소수라서 끝에서도 1에 못 미칠 수 있습니다 */
    const progress =
      scrollable - scrollTop <= 1
        ? 1
        : Math.min(Math.max(scrollTop / scrollable, 0), 1);
    progressRef.current = progress;
    invalidate();
    onTearAction(progress > 0);

    if (progress < 1 || isCompletedRef.current) return;
    isCompletedRef.current = true;
    onCompleteAction();
  };

  return (
    <div
      ref={scrollRef}
      role="region"
      aria-label="팩 뜯기"
      tabIndex={0}
      /* 스크롤 막대가 생기면 캔버스의 폭이 줄어 팩이 움직입니다 */
      className={cn(
        'relative size-full overscroll-contain outline-none [scrollbar-width:none] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-hair [&::-webkit-scrollbar]:hidden',
        isReady ? 'overflow-y-auto' : 'overflow-hidden',
      )}
      onScroll={handleScroll}
    >
      <div className="sticky top-0 h-full">
        <Canvas
          frameloop="demand"
          dpr={[1, 2]}
          onCreated={({ gl }) => (gl.toneMapping = AgXToneMapping)}
        >
          <Suspense fallback={null}>
            <PackScene
              card={card}
              progressRef={progressRef}
              onReadyAction={onReadyAction}
            />
          </Suspense>
        </Canvas>
      </div>
      <div className="h-[220vh]" aria-hidden />
    </div>
  );
}
