'use client';

import { useMutation } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { updateUserProfile, type IUpdateUserProfileParams } from '@/actions/supabase/user';
import { useUserStore } from '@/stores';
import { CONSOLE_ERROR, TOAST_ERROR } from '@/utils/constants/messages';

/**
 * 닉네임과 캐릭터 저장 훅
 * @description 겹치는 닉네임은 오류가 아니라 success: false로 옵니다. 부르는 화면이 입력칸 아래에 보여 줍니다.
 */
export function useUpdateUserProfile() {
  const setUserNickname = useUserStore(state => state.setUserNickname);
  const setUserAvatar = useUserStore(state => state.setUserAvatar);

  const updateProfile = useMutation({
    mutationFn: (profile: IUpdateUserProfileParams) => updateUserProfile(profile),
    onSuccess: ({ success }, { nickname, avatar }) => {
      if (!success) return;
      if (nickname) setUserNickname(nickname);
      if (avatar) setUserAvatar(avatar);
    },
    onError: error => {
      console.error(CONSOLE_ERROR.UPDATE_PROFILE, error);
      toast.error(TOAST_ERROR.UPDATE_PROFILE);
    },
  });

  return {
    updateUserProfile: updateProfile.mutate,
    isPending: updateProfile.isPending,
    isSaved: updateProfile.data?.success === true,
  };
}
