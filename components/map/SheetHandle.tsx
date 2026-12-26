'use client';

import { useRef, type PointerEvent, type ReactNode, type Ref } from 'react';
import { cn } from '@/lib/cn';

export interface ISheetHandle {
  ref?: Ref<HTMLButtonElement>;
  /** 보이는 글자가 없을 때의 이름 */
  ariaLabel?: string;
  /** 열고 닫는 손잡이일 때만 */
  isExpanded?: boolean;
  onClick: () => void;
  onSwipeAction: (direction: 'up' | 'down') => void;
  children?: ReactNode;
  className?: string;
}

/** 이만큼 밀면 놓지 않아도 움직입니다(px) */
const SWIPE_PX = 24;

/** 아래에 붙은 칸의 손잡이. 누르거나 위아래로 밉니다 */
export default function SheetHandle({
  ref,
  ariaLabel,
  isExpanded,
  onClick,
  onSwipeAction,
  children,
  className,
}: ISheetHandle) {
  const startYRef = useRef<number | null>(null);
  /** 민 것을 누른 것으로도 세면 열렸다가 바로 닫힙니다 */
  const hasSwipedRef = useRef(false);

  const handlePointerDown = ({
    clientY,
    pointerId,
    currentTarget,
  }: PointerEvent) => {
    currentTarget.setPointerCapture(pointerId);
    startYRef.current = clientY;
    hasSwipedRef.current = false;
  };

  const handlePointerMove = ({ clientY }: PointerEvent) => {
    if (startYRef.current === null) return;

    const moved = clientY - startYRef.current;
    if (Math.abs(moved) < SWIPE_PX) return;

    startYRef.current = null;
    hasSwipedRef.current = true;
    onSwipeAction(moved < 0 ? 'up' : 'down');
  };

  const handlePointerEnd = () => (startYRef.current = null);

  const handleClick = () => {
    if (!hasSwipedRef.current) onClick();
    hasSwipedRef.current = false;
  };

  return (
    <button
      ref={ref}
      type="button"
      aria-label={ariaLabel}
      aria-expanded={isExpanded}
      onClick={handleClick}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      className={cn(
        'relative flex w-full shrink-0 cursor-pointer touch-none items-center justify-between',
        className,
      )}
    >
      <i
        aria-hidden
        className="absolute top-[9px] left-1/2 h-[5px] w-[42px] -translate-x-1/2 rounded-full bg-hair"
      />
      {children}
    </button>
  );
}
