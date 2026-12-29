'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { BookmarkRowInsert, createBookmarkCafe } from '@/actions/supabase/bookmark';
import { useUserStore } from '@/stores';
import { bookmarkCafeQuery } from '@/queries/supabase/bookmark';
import type { ISupabaseBookmarkCafe } from '@/types/supabase/bookmark';
import { CONSOLE_ERROR, TOAST_ERROR, TOAST_SUCCESS } from '@/utils/constants/messages';

type TBookmarkInput = Pick<ISupabaseBookmarkCafe, 'id' | 'name' | 'address' | 'coordX' | 'coordY'>;

/** 북마크한 카페 추가 훅. 목록에 먼저 더하고, 저장에 실패하면 뺍니다 */
export function useCreateBookmarkCafe() {
    const queryClient = useQueryClient();

    const userId = useUserStore(state => state.session?.user?.id ?? '');
    const queryKey = bookmarkCafeQuery.all(userId);

    const updateList = (update: (cafes: ISupabaseBookmarkCafe[]) => ISupabaseBookmarkCafe[]) =>
        queryClient.setQueryData<{ data: ISupabaseBookmarkCafe[] }>(
            queryKey,
            previous => previous && { ...previous, data: update(previous.data) },
        );

    const uploadBookmark = useMutation({
        mutationFn: (cafe: TBookmarkInput) => createBookmarkCafe(cafe satisfies Omit<BookmarkRowInsert, 'user_id'>),
        onMutate: async cafe => {
            /* 받고 있던 목록이 늦게 와서 먼저 더한 것을 지우지 않게 합니다 */
            await queryClient.cancelQueries({ queryKey });
            updateList(cafes => [{ ...cafe, user_id: userId, created_at: new Date().toISOString() }, ...cafes]);
        },
        onSuccess: () => {
            toast.success(TOAST_SUCCESS.CREATE_BOOKMARK);
        },
        onError: (error, { id }) => {
            updateList(cafes => cafes.filter(cafe => cafe.id !== id));
            console.error(CONSOLE_ERROR.CREATE_BOOKMARK_CAFE, error);
            toast.error(TOAST_ERROR.CREATE_BOOKMARK);
        },
        onSettled: () => queryClient.invalidateQueries({ queryKey }),
    });

    return { createBookmarkCafe: uploadBookmark.mutate, isCreating: uploadBookmark.isPending };
}
