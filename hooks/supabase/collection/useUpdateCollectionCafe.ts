'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { updateCollectionCafe } from '@/actions/supabase/collection';
import { collectionCafeQuery } from '@/queries/supabase/collection';
import type { CollectionRecord } from '@/schema/collection';
import { useUserStore } from '@/stores';
import type { ISupabaseCollectionCafe } from '@/types/supabase/collection';
import { CONSOLE_ERROR, TOAST_ERROR } from '@/utils/constants/messages';

export interface IUpdateCollectionCafeInput {
  /** 카드 ID */
  id: number;
  /** 바꿀 기록만 넣습니다 */
  cafe: CollectionRecord;
}

/** 저장했거나 저장하는 중인 기록을 목록에 반영합니다 */
export const applyRecord = (
  cards: ISupabaseCollectionCafe[],
  { id, cafe }: IUpdateCollectionCafeInput,
): ISupabaseCollectionCafe[] =>
  cards.map(card => (card.id === id ? { ...card, ...cafe } : card));

/**
 * 카드의 기록 저장 훅
 * @description 저장하는 동안의 값은 useCollectionCafes가 목록에 얹어 보여 줍니다. 실패하면 얹은 값만 빠지므로
 * 되돌리는 코드가 없습니다. 빠르게 여러 번 눌러도 마지막 값이 남도록 차례로 보냅니다(scope).
 */
export function useUpdateCollectionCafe() {
  const queryClient = useQueryClient();

  const userId = useUserStore(state => state.session?.user?.id ?? '');

  const queryKey = collectionCafeQuery.all(userId);
  const mutationKey = collectionCafeQuery.update();

  /** 같은 카드의 저장이 더 남아 있으면 이번 실패는 화면에 보이지 않습니다 */
  const hasNextUpdate = (id: number): boolean =>
    queryClient.isMutating({
      mutationKey,
      predicate: ({ state }) =>
        (state.variables as IUpdateCollectionCafeInput).id === id,
    }) > 1;

  const updateCollection = useMutation({
    mutationKey,
    scope: { id: mutationKey[0] },
    /* 기본값이면 오프라인에서 실패하지 않고 멈춰 있습니다. 바로 실패해야 안내할 수 있습니다 */
    networkMode: 'always',
    mutationFn: ({ id, cafe }: IUpdateCollectionCafeInput) =>
      updateCollectionCafe(cafe, id),
    onSuccess: (_, input) =>
      queryClient.setQueryData<{ data: ISupabaseCollectionCafe[] }>(
        queryKey,
        saved => saved && { data: applyRecord(saved.data, input) },
      ),
    onError: (error, { id }) => {
      console.error(CONSOLE_ERROR.EDIT_COLLECTION_CAFE, error);
      if (!hasNextUpdate(id)) toast.error(TOAST_ERROR.EDIT_COLLECTION);
    },
    /* 저장됐는데 응답만 잃었을 수 있으므로 실패했을 때도 다시 읽습니다. 기다리지는 않습니다 */
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey });
    },
  });

  return { updateCollectionCafe: updateCollection.mutateAsync };
}
