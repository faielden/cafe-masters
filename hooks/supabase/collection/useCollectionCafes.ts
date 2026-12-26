'use client';

import { useQuery } from '@tanstack/react-query';
import { INTERNAL_PATHS } from '@/lib/paths';
import { collectionCafeQuery } from '@/queries/supabase/collection';
import { useUserStore } from '@/stores';
import type { ISupabaseCollectionCafe } from '@/types/supabase/collection';
import { fetchJson } from '@/utils/shared/fetchJson';

/** 불러오기 전에도 참조가 같아야 이 목록에 기대는 effect가 다시 돌지 않습니다 */
const EMPTY: ISupabaseCollectionCafe[] = [];

/** 내가 모은 카드 전체. 거르기와 정렬은 화면에서 합니다 */
export function useCollectionCafes() {
  const session = useUserStore(state => state.session);

  const { data, isPending, fetchStatus, isFetching, isError, error, refetch } =
    useQuery({
      enabled: !!session,
      queryKey: collectionCafeQuery.all(session?.user?.id ?? ''),
      queryFn: () =>
        fetchJson<{ data: ISupabaseCollectionCafe[] }>(
          INTERNAL_PATHS.API_COLLECTION,
        ),
    });

  return {
    collectionCafes: data?.data ?? EMPTY,
    /* 로그인 전에는 조회하지 않으므로 기다리는 상태가 아닙니다 */
    isPending: isPending && fetchStatus !== 'idle',
    isFetching,
    isError,
    error,
    refetch,
  };
}
