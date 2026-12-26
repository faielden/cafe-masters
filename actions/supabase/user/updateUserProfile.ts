'use server';

import { createServerSupabaseClient } from '@/utils/supabase/server';
import { TOAST_ERROR } from '@/utils/constants/messages';

export interface IUpdateUserProfileParams {
  user_id: string;
  nickname?: string;
  gender?: 'male' | 'female';
}

export interface IUpdateUserProfileResult {
  success: boolean;
  /** 사용자에게 보여 줄 실패 사유. 운영 빌드는 서버 액션이 던진 오류의 문구를 지우므로 값으로 돌려줍니다 */
  message?: string;
}

/** DB의 UNIQUE 제약 위반 코드 */
const UNIQUE_VIOLATION = '23505';

/**
 * 유저 프로필 업데이트
 * @description 닉네임 중복은 DB의 UNIQUE 제약이 판정합니다. 미리 조회하면 다른 사용자의 행을 읽어야 하고,
 * 조회와 저장 사이에 같은 닉네임이 먼저 저장될 수 있습니다.
 * @returns 성공 여부와, 닉네임이 겹쳤을 때의 안내 문구
 */
export async function updateUserProfile(params: IUpdateUserProfileParams): Promise<IUpdateUserProfileResult> {
  if (!params.user_id) throw new Error('유저 ID가 유효하지 않습니다.');
  if (!params.nickname && !params.gender) throw new Error('업데이트할 정보가 없습니다.');

  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user || user.id !== params.user_id) throw new Error('인증이 필요합니다.');

  const updateData: { nickname?: string; gender?: 'male' | 'female' } = {};
  if (params.nickname) updateData.nickname = params.nickname;
  if (params.gender) updateData.gender = params.gender;

  const { error } = await supabase
    .from('user')
    .update(updateData)
    .eq('user_id', params.user_id);

  if (error?.code === UNIQUE_VIOLATION) return { success: false, message: TOAST_ERROR.DUPLICATED_NICKNAME };
  if (error) throw new Error(`프로필 업데이트 실패: ${error.message}`);

  return { success: true };
}
