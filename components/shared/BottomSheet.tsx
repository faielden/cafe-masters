'use client';

import {
  useEffect,
  useId,
  useRef,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { cn } from '@/lib/cn';

export interface IBottomSheet {
  isOpen: boolean;
  /** 바깥을 누르거나 Esc를 누르거나 '닫기'를 눌렀을 때 */
  onCloseAction: () => void;
  title: string;
  /** 제목 오른쪽의 글자 버튼. 비우면 '닫기'입니다 */
  action?: { text: string; onClick: () => void; isDisabled?: boolean };
  children: ReactNode;
  /** 내용이 길어 스크롤되어도 아래에 남는 버튼 */
  footer?: ReactNode;
  /** 셸이 없는 화면 위에서 열 때. 데스크톱에서 가운데에 놓고 화면 전체를 어둡게 합니다 */
  isCentered?: boolean;
}

/**
 * 아래에서 올라오는 창
 * @description 네이티브 dialog라서 포커스 가두기, Esc, 배경 비활성화가 따라옵니다.
 * 데스크톱에서는 휴대폰 화면이 놓인 왼쪽 390px 안에서 열립니다.
 */
export default function BottomSheet({
  isOpen,
  onCloseAction,
  title,
  action,
  children,
  footer,
  isCentered = false,
}: IBottomSheet) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isPressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  /* 창 안에서 글자를 끌어 고르다가 바깥에서 놓은 것은 바깥을 누른 것이 아닙니다 */
  const handleMouseDown = ({ target, currentTarget }: MouseEvent) =>
    (isPressedOutsideRef.current = target === currentTarget);

  const handleClick = ({ target, currentTarget }: MouseEvent) => {
    if (isPressedOutsideRef.current && target === currentTarget)
      onCloseAction();
  };

  /* 부모가 닫은 경우에도 불립니다. 닫기 동작이 뒤로 가기라서 두 번 부르면 화면이 하나 더 넘어갑니다 */
  const handleClose = () => {
    if (isOpen) onCloseAction();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onMouseDown={handleMouseDown}
      onClick={handleClick}
      onClose={handleClose}
      className={cn(
        'fixed inset-x-0 top-auto bottom-0 m-0 max-h-[88dvh] w-full max-w-none flex-col rounded-t-[22px] bg-panel text-ink backdrop:bg-[rgba(28,34,51,.5)] open:flex motion-safe:animate-sheet-up md:w-[390px]',
        isCentered
          ? 'md:mx-auto'
          : 'md:backdrop:bg-transparent md:backdrop:bg-[linear-gradient(to_right,rgba(28,34,51,.5)_390px,transparent_390px)]',
      )}
    >
      {isOpen && (
        <>
          <header className="flex shrink-0 items-center justify-between pt-2.5 pr-2 pl-5">
            <h2 id={titleId} className="text-xl font-bold">
              {title}
            </h2>
            <button
              type="button"
              disabled={action?.isDisabled}
              onClick={action?.onClick ?? onCloseAction}
              className="h-13 shrink-0 cursor-pointer px-3 text-[15px] font-semibold text-ink-muted disabled:cursor-not-allowed disabled:opacity-45"
            >
              {action?.text ?? '닫기'}
            </button>
          </header>
          <div
            className={cn(
              'min-h-0 overflow-y-auto overscroll-contain px-5',
              /* 버튼이 없으면 그 자리만큼을 여백으로 둡니다. 긴 글이 바닥까지 이어집니다 */
              footer
                ? 'pb-2'
                : 'pb-[calc(1.375rem+max(1.875rem,env(safe-area-inset-bottom)))]',
            )}
          >
            {children}
          </div>
          {footer && (
            <footer className="shrink-0 px-5 pt-3.5 pb-[max(1.875rem,env(safe-area-inset-bottom))]">
              {footer}
            </footer>
          )}
        </>
      )}
    </dialog>
  );
}
