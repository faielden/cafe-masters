'use client';

import { useEffect, useRef, useState } from 'react';
import CafeInterior from '@/components/opening/CafeInterior';
import DrawnCard, { type IDrawnCardView } from '@/components/opening/DrawnCard';
import OpeningStage, {
  type IOpeningStage,
} from '@/components/opening/OpeningStage';

export interface IPackOpening
  extends IDrawnCardView,
    Omit<IOpeningStage, 'isTearing' | 'onTearAction'> {
  /** 팩을 뜯고 결과 화면으로 넘어갔는지 */
  isRevealed: boolean;
}

/** 창의 내용. 열 때마다 새로 만들어져 뜯던 상태가 다음 팩에 남지 않습니다 */
function PackOpening({
  card,
  isRevealed,
  onRevealAction,
  onCloseAction,
  onPlaceAction,
  onRecordAction,
}: IPackOpening) {
  const [isTearing, setIsTearing] = useState(false);

  return (
    <>
      {/* 뽑은 카드가 나타나는 동안에도 남아 결정면과 겹쳐 바뀝니다 */}
      <CafeInterior
        isDimmed={isTearing || isRevealed}
        className="absolute inset-0 -z-10"
      />
      {isRevealed ? (
        <DrawnCard
          card={card}
          onPlaceAction={onPlaceAction}
          onRecordAction={onRecordAction}
        />
      ) : (
        <OpeningStage
          card={card}
          isTearing={isTearing}
          onTearAction={setIsTearing}
          onRevealAction={onRevealAction}
          onCloseAction={onCloseAction}
        />
      )}
    </>
  );
}

export interface IPackOpeningModal extends Omit<IPackOpening, 'card'> {
  /** 서버가 저장한 카드. null이면 창을 닫습니다 */
  card: IPackOpening['card'] | null;
}

/**
 * 카드팩 개봉 창. 팩을 뜯는 화면과 뽑은 카드를 차례로 보여 줍니다
 * @description 네이티브 dialog를 써서 포커스를 안에 가두고 배경을 비활성화합니다.
 * 바깥 탭에는 반응하지 않습니다. 전체 화면이라 바깥 영역이 없습니다.
 */
export default function PackOpeningModal({
  card,
  ...props
}: IPackOpeningModal) {
  const { isRevealed, onCloseAction } = props;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isOpen = card !== null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
      /* 첫 버튼(건너뛰기)에 초점이 가면, 준비되기 전에 스페이스를 눌렀을 때 건너뛰어집니다 */
      dialog.focus();
    }
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  /* 모달 뒤의 문서가 스크롤되지 않게 막고, 닫으면 원래대로 돌립니다 */
  useEffect(() => {
    if (!isOpen) return;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  /* Esc와 안드로이드의 뒤로 가기는 브라우저가 창을 닫은 후 여기로 옵니다. 부모가 닫은 경우에도 불립니다 */
  const handleClose = () => {
    if (isOpen) onCloseAction();
  };

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      aria-label={isRevealed ? '뽑은 카드' : '카드팩 개봉'}
      onClose={handleClose}
      /* 컬렉션의 window 방향키 핸들러가 배경을 움직이지 않게 막습니다 */
      onKeyDown={event => event.stopPropagation()}
      className="on-backdrop fixed inset-0 isolate m-0 size-full max-h-none max-w-none bg-transparent outline-none"
    >
      {card && <PackOpening card={card} {...props} />}
    </dialog>
  );
}
