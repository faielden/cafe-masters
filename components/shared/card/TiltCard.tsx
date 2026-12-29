'use client';

import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import Pocket from '@/components/shared/card/Pocket';
import '@/app/card-styles.css';

export interface ITiltCard {
  /** CafeCard 또는 SealedPack */
  children: ReactNode;
  /** 마우스를 따라 움직이는 빛 */
  hasLight?: boolean;
  /** 포켓의 여백과 모서리 */
  className?: string;
}

/** 마우스가 있고 움직임 줄이기를 켜지 않은 기기에서만 기웁니다 */
const TILT_QUERY = '(hover: hover) and (prefers-reduced-motion: no-preference)';

const TILT_PROPERTIES = [
  '--rotate-x',
  '--rotate-y',
  '--shine-x',
  '--mouse-x',
  '--mouse-y',
  '--light',
];

/** 포켓에 꽂힌 카드가 마우스를 따라 기울고 빛이 움직입니다. 크게 보는 카드에 씁니다 */
export default function TiltCard({
  children,
  hasLight = false,
  className,
}: ITiltCard) {
  const stageRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);

  /** 마지막 포인터 좌표. 프레임마다 한 번만 읽습니다 */
  const pointerRef = useRef({ clientX: 0, clientY: 0 });
  const frameRef = useRef<number | null>(null);

  /**
   * 기울기·반사·광원을 한 프레임에 함께 갱신합니다
   * @description getBoundingClientRect는 강제 레이아웃을 유발하므로 프레임당 한 번만 부릅니다.
   * 기울지 않는 바깥 요소를 재야 기울기가 다음 계산에 섞이지 않습니다.
   */
  const applyPointer = () => {
    frameRef.current = null;

    const rect = stageRef.current?.getBoundingClientRect();
    const surface = surfaceRef.current;

    if (!surface || !rect?.width || !rect.height) return;

    const ratioX = (pointerRef.current.clientX - rect.left) / rect.width;
    const ratioY = (pointerRef.current.clientY - rect.top) / rect.height;

    surface.style.setProperty('--rotate-x', `${(ratioY - 0.5) * 40}deg`);
    surface.style.setProperty('--rotate-y', `${(ratioX - 0.5) * -40}deg`);

    /* 카드는 기울고 반사는 평면에서 미끄러집니다.
       이동폭을 회전보다 좁게 잡아야 두 표면이 다르다는 것이 움직임으로 드러납니다 */
    surface.style.setProperty('--shine-x', `${30 + ratioX * 40}%`);
    surface.style.setProperty('--mouse-x', `${ratioX * 100}%`);
    surface.style.setProperty('--mouse-y', `${ratioY * 100}%`);
    surface.style.setProperty('--light', '0.8');
  };

  const cancelFrame = () => {
    if (frameRef.current === null) return;
    cancelAnimationFrame(frameRef.current);
    frameRef.current = null;
  };

  const handleMouseMove = ({ clientX, clientY }: MouseEvent) => {
    if (!window.matchMedia(TILT_QUERY).matches) return;

    pointerRef.current = { clientX, clientY };

    /* 마우스 폴링은 화면 주사율보다 잦으므로 프레임당 한 번으로 묶습니다 */
    frameRef.current ??= requestAnimationFrame(applyPointer);
  };

  const handleMouseLeave = () => {
    cancelFrame();
    TILT_PROPERTIES.forEach(property =>
      surfaceRef.current?.style.removeProperty(property),
    );
  };

  useEffect(() => cancelFrame, []);

  return (
    <div
      ref={stageRef}
      className="tilt-stage"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div ref={surfaceRef} className="tilt-surface">
        <Pocket className={className}>
          <div className="relative">
            {children}
            {hasLight && <div aria-hidden className="tilt-light" />}
          </div>
        </Pocket>
      </div>
    </div>
  );
}
