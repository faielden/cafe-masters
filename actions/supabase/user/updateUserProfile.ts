'use server';

import { profileSetupSchema, type ProfileSetupData } from '@/schema/setup';
import { createServerSupabaseClient } from '@/utils/supabase/server';
import { TOAST_ERROR } from '@/utils/constants/messages';

/** 바꿀 항목만 넣습니다 */
export type IUpdateUserProfileParams = Partial<ProfileSetupData>;

export interface IUpdateUserProfileResult {
  success: boolean;
  /** 사용자에게 보여 줄 실패 사유. 운영 빌드는 서버 액션이 던진 오류의 문구를 지우므로 값으로 돌려줍니다 */
  message?: string;
}

/** DB의 UNIQUE 제약 위반 코드 */
const UNIQUE_VIOLATION = '23505';

/**
 * 로그인한 사용자의 닉네임과 캐릭터 저장
 * @description 닉네임 중복은 DB의 UNIQUE 제약이 판정합니다. 미리 조회하면 다른 사용자의 행을 읽어야 하고,
 * 조회와 저장 사이에 같은 닉네임이 먼저 저장될 수 있습니다.
 * @returns 성공 여부와, 닉네임이 겹쳤을 때의 안내 문구
 */
export async function updateUserProfile(params: IUpdateUserProfileParams): Promise<IUpdateUserProfileResult> {
  /* 스키마에 없는 항목은 여기서 버려집니다 */
  const { data: profile } = profileSetupSchema.partial().safeParse(params);

  if (!profile) throw new Error('닉네임이나 캐릭터가 유효하지 않습니다.');
  if (!profile.nickname && !profile.avatar) throw new Error('업데이트할 정보가 없습니다.');

  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error('로그인이 필요합니다.');

  const { data, error } = await supabase
    .from('user')
    .update(profile)
    .eq('user_id', user.id)
    .select('user_id');

  if (error?.code === UNIQUE_VIOLATION) return { success: false, message: TOAST_ERROR.DUPLICATED_NICKNAME };
  if (error) throw new Error(`프로필 업데이트 실패: ${error.message}`);
  /* 사용자 행이 없어도 오류는 나지 않습니다. 성공으로 보면 닉네임이 없어 이름표 만들기로 계속 되돌아갑니다 */
  if (!data.length) throw new Error('프로필 업데이트 실패: 사용자 행이 없습니다.');

  return { success: true };
}
