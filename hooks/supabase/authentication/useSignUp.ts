'use client';

import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { createBrowserSupabaseClient } from '@/utils/supabase/client';
import { getAuthErrorMessage } from '@/utils/shared/authError';
import { toast } from 'react-toastify';
import { APP_PATHS } from '@/lib/paths';

/**
 * 이메일 회원가입 훅
 * @description 인증 코드를 보내고 코드 입력 화면으로 갑니다. 닉네임과 캐릭터는 인증한 후 이름표 만들기에서 받습니다.
 */
export function useSignUp() {
  const supabase = createBrowserSupabaseClient();
  const router = useRouter();

  const signUp = useMutation({
    mutationFn: async ({ email, password }: { email: string; password: string }) => {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${process.env.NEXT_PUBLIC_BASE_URL}${APP_PATHS.SIGNUP_CONFIRM}`,
        },
      });

      if (error) throw error;
    },

    onSuccess: (_, { email }) => {
      sessionStorage.setItem('signup_email', email);
      router.push(APP_PATHS.SIGNUP_VERIFY);
    },

    onError: error => {
      const errorMessage = getAuthErrorMessage(error);
      toast.error(errorMessage);
    },
  });

  /* 끝난 후에도 화면이 바뀔 때까지 막습니다 */
  return { signUp: signUp.mutate, isPending: signUp.isPending || signUp.isSuccess };
}
