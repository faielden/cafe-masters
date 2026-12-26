'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { useUserStore } from '@/stores';
import { deleteBookmarkCafe } from '@/actions/supabase/bookmark';
import { bookmarkCafeQuery } from '@/queries/supabase/bookmark';
import type { ISupabaseBookmarkCafe } from '@/types/supabase/bookmark';
import { CONSOLE_ERROR, TOAST_ERROR, TOAST_SUCCESS } from '@/utils/constants/messages';

/** 북마크한 카페 삭제 훅. 목록에서 먼저 빼고, 저장에 실패하면 되돌립니다 */
export function useDeleteBookmarkCafe() {
    const queryClient = useQueryClient();

    const userId = useUserStore(state => state.session?.user?.id ?? '');
    const queryKey = bookmarkCafeQuery.all(userId);

    const updateList = (update: (cafes: ISupabaseBookmarkCafe[]) => ISupabaseBookmarkCafe[]) =>
        queryClient.setQueryData<{ data: ISupabaseBookmarkCafe[] }>(
            queryKey,
            previous => previous && { ...previous, data: update(previous.data) },
        );

    const deleteBookmark = useMutation({
        mutationFn: (cafeId: number) => deleteBookmarkCafe(cafeId),
        onMutate: async cafeId => {
            await queryClient.cancelQueries({ queryKey });
            const deleted = queryClient
                .getQueryData<{ data: ISupabaseBookmarkCafe[] }>(queryKey)
                ?.data.find(({ id }) => id === cafeId);
            updateList(cafes => cafes.filter(({ id }) => id !== cafeId));
            return { deleted };
        },
        onSuccess: () => {
            toast.success(TOAST_SUCCESS.DELETE_BOOKMARK);
        },
        onError: (error, _cafeId, context) => {
            const deleted = context?.deleted;
            if (deleted) updateList(cafes => [deleted, ...cafes]);
            console.error(CONSOLE_ERROR.DELETE_BOOKMARK_CAFE, error);
            toast.error(TOAST_ERROR.DELETE_BOOKMARK);
        },
        onSettled: () => queryClient.invalidateQueries({ queryKey }),
    });

    return { deleteBookmarkCafe: deleteBookmark.mutate, isDeleting: deleteBookmark.isPending };
}
