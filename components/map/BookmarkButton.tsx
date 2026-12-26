'use client';

import { Bookmark } from 'lucide-react';
import { toast } from 'react-toastify';
import {
  useBookmarkCafes,
  useCreateBookmarkCafe,
  useDeleteBookmarkCafe,
} from '@/hooks/supabase/bookmark';
import { useAuthStatus } from '@/hooks/ui/useAuthStatus';
import { cn } from '@/lib/cn';
import type { IPlace } from '@/types/shared/place';
import { TOAST_ERROR } from '@/utils/constants/messages';

export interface IBookmarkButton {
  place: IPlace;
  isBookmarked: boolean;
}

/** 북마크를 켜고 끕니다. 누르면 바로 바뀌고 저장에 실패하면 되돌아옵니다 */
export default function BookmarkButton({
  place,
  isBookmarked,
}: IBookmarkButton) {
  const authStatus = useAuthStatus();
  const { isPending: isListPending } = useBookmarkCafes();
  const { createBookmarkCafe, isCreating } = useCreateBookmarkCafe();
  const { deleteBookmarkCafe, isDeleting } = useDeleteBookmarkCafe();

  const handleClick = () => {
    if (authStatus === 'signedOut')
      return toast.error(TOAST_ERROR.BOOMARK_TOGGLE_WITHOUT_SIGNIN);
    /* 저장하는 동안 또 누르면 추가와 제거의 순서가 뒤바뀔 수 있습니다 */
    if (isCreating || isDeleting) return;

    const { placeId, name, address, coordX, coordY } = place;
    const id = Number(placeId);
    if (isBookmarked) deleteBookmarkCafe(id);
    else createBookmarkCafe({ id, name, address, coordX, coordY });
  };

  return (
    <button
      type="button"
      aria-label="북마크"
      aria-pressed={isBookmarked}
      disabled={authStatus === 'checking' || isListPending}
      onClick={handleClick}
      /* 휴대폰의 손잡이와 겹치는 모서리에서도 이 버튼이 눌립니다 */
      className="relative z-1 flex size-11 shrink-0 cursor-pointer items-center justify-center disabled:cursor-not-allowed disabled:opacity-45"
    >
      <Bookmark
        aria-hidden
        strokeWidth={1.8}
        className={cn('size-7', isBookmarked && 'fill-current')}
      />
    </button>
  );
}
