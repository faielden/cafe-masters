import 'server-only';

import { getAuthContext } from "@/data/supabase/getAuthContext";
import { ISupabaseBookmarkCafe } from "@/types/supabase/bookmark";

/** 
 * 모든 북마크 카페 조회
 */
export async function getBookmarkCafes(): Promise<{ data: ISupabaseBookmarkCafe[] }> {
    const { supabase, user } = await getAuthContext();

    if (!user) throw new Error('로그인이 필요합니다.');

    const user_id = user.id;
    const { data, error } = await supabase
        .from('bookmark')
        .select('*')
        .eq('user_id', user_id)
        .order('created_at', { ascending: true });

    if (error) throw new Error(error.message);

    return { data: data ?? [] };
}
