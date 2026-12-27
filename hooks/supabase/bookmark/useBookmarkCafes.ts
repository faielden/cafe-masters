'use client';

import { useQuery } from '@tanstack/react-query';
import { INTERNAL_PATHS } from '@/lib/paths';
import { bookmarkCafeQuery } from '@/queries/supabase/bookmark';
import { useUserStore } from '@/stores';
import type { ISupabaseBookmarkCafe } from '@/types/supabase/bookmark';
import { fetchJson } from '@/utils/shared/fetchJson';

/** 불러오기 전에도 참조가 같아야 이 목록에 기대는 effect가 다시 돌지 않습니다 */
const EMPTY: ISupabaseBookmarkCafe[] = [];

/** 내가 북마크한 카페 전체 */
export function useBookmarkCafes() {
  const session = useUserStore(state => state.session);

  const { data, isPending, fetchStatus, isFetching, isError, error, refetch } =
    useQuery({
      enabled: !!session,
      queryKey: bookmarkCafeQuery.all(session?.user?.id ?? ''),
      queryFn: () =>
        fetchJson<{ data: ISupabaseBookmarkCafe[] }>(
          INTERNAL_PATHS.API_BOOKMARK,
        ),
    });

  return {
    bookmarkCafes: data?.data ?? EMPTY,
    /* 로그인 전에는 조회하지 않으므로 기다리는 상태가 아닙니다 */
    isPending: isPending && fetchStatus !== 'idle',
    isFetching,
    isError,
    error,
    refetch,
  };
}
