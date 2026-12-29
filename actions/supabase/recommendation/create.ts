'use server';

import { createServerSupabaseClient } from "@/utils/supabase/server";
import { RecommendationRowInsert } from "@/actions/supabase/recommendation";

/**
 * 추천 카페 추가 (관리자 전용)
 * @param cafe 카페 데이터
 */
export async function createRecommendationCafe(cafe: RecommendationRowInsert): Promise<boolean> {
    if (!cafe) throw new Error('추천 카페 추가를 위한 카페 데이터가 유효하지 않습니다.');

    const supabase = await createServerSupabaseClient();
    const user = await supabase.auth.getUser();

    if (!user?.data?.user) throw new Error('로그인이 필요합니다.');

    const { data: userData, error: userError } = await supabase
        .from('user')
        .select('admin')
        .eq('user_id', user.data.user.id)
        .single();

    if (userError || !userData) throw new Error(`사용자 정보를 가져올 수 없습니다: ${userError?.message}`);
    if (!userData.admin) throw new Error(`관리자 권한이 필요합니다. (현재 admin: ${userData.admin})`);

    const { error } = await supabase.from('recommendation').insert({
        ...cafe,
        created_at: new Date().toISOString(),
    });

    if (error) throw new Error(error.message);
    return true;
}
