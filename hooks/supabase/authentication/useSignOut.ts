'use client';

import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import { signOut } from '@/actions/supabase/authentication';
import { APP_PATHS } from '@/lib/paths';
import { useUserStore } from '@/stores';
import { CONSOLE_ERROR, TOAST_ERROR, TOAST_SUCCESS } from '@/utils/constants/messages';

/** 로그아웃 훅. 끝나면 수집 탭으로 갑니다 */
export function useSignOut() {
  const router = useRouter();

  const resetUser = useUserStore(state => state.resetUser);

  const signOutUser = useMutation({
    mutationFn: () => signOut(),
    onSuccess: () => {
      resetUser();
      toast.success(TOAST_SUCCESS.SIGNOUT);
      router.replace(APP_PATHS.COLLECT);
    },
    onError: error => {
      console.error(CONSOLE_ERROR.SIGNOUT, error);
      toast.error(TOAST_ERROR.SIGNOUT);
    },
  });

  return { signOut: signOutUser.mutate, isPending: signOutUser.isPending };
}
