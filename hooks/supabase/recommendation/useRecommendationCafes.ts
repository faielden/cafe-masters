'use client';

import { useQuery } from '@tanstack/react-query';
import { INTERNAL_PATHS } from '@/lib/paths';
import { recommendationCafeQuery } from '@/queries/supabase/recommendation';
import type { ISupabaseRecommendationCafe } from '@/types/supabase/recommendation';
import { fetchJson } from '@/utils/shared/fetchJson';

/** 불러오기 전에도 참조가 같아야 이 목록에 기대는 effect가 다시 돌지 않습니다 */
const EMPTY: ISupabaseRecommendationCafe[] = [];

/** 추천 카페 전체. 로그인하지 않아도 봅니다 */
export function useRecommendationCafes() {
  const { data, isPending, isFetching, isError, error, refetch } = useQuery({
    queryKey: recommendationCafeQuery.all(),
    queryFn: async () =>
      (
        await fetchJson<{ data: ISupabaseRecommendationCafe[] }>(
          INTERNAL_PATHS.API_RECOMMENDATION,
        )
      ).data,
  });

  return {
    recommendationCafes: data ?? EMPTY,
    isPending,
    isFetching,
    isError,
    error,
    refetch,
  };
}
