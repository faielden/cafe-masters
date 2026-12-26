'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { X } from 'lucide-react';
import { useOverlay } from '@/hooks/ui/useOverlay';
import type { ISupabaseCollectionCafe } from '@/types/supabase/collection';

export interface IPhotoDialog {
  card: ISupabaseCollectionCafe;
}

/** 자르지 않은 사진(?overlay=photo). 어디를 눌러도 닫힙니다 */
export default function PhotoDialog({ card }: IPhotoDialog) {
  const { overlay, closeOverlay } = useOverlay();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const isOpen = overlay === 'photo' && !!card.image;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  /* 부모가 닫은 경우에도 불립니다. 그사이 연 다른 창까지 닫지 않게 합니다 */
  const handleClose = () => {
    if (isOpen) closeOverlay();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-label={`${card.name} 사진`}
      onClick={closeOverlay}
      onClose={handleClose}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none bg-[rgba(16,20,31,.95)] backdrop:bg-transparent"
    >
      {isOpen && card.image && (
        <>
          {/* 올릴 때 이미 줄인 파일입니다. 다시 압축하지 않고 그대로 보여 줍니다 */}
          <Image
            src={card.image}
            alt={`${card.name} 사진`}
            fill
            unoptimized
            className="cursor-zoom-out object-contain"
          />
          <button
            type="button"
            aria-label="닫기"
            className="absolute top-[max(.75rem,env(safe-area-inset-top))] right-3 flex size-11 cursor-pointer items-center justify-center rounded-full bg-[rgba(16,20,31,.7)] text-white"
          >
            <X aria-hidden strokeWidth={1.8} />
          </button>
        </>
      )}
    </dialog>
  );
}
