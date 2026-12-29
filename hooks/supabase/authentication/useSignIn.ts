'use client';

import { createBrowserSupabaseClient } from '@/utils/supabase/client';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { getAuthErrorMessage } from '@/utils/shared/authError';
import { toast } from 'react-toastify';
import { APP_PATHS } from '@/lib/paths';

export function useSignIn() {
  const supabase = createBrowserSupabaseClient();
  const router = useRouter();

  const signIn = useMutation({
    mutationFn: async ({ email, password }: { email: string; password: string }) => {
      const { error } = await supabase.auth.signInWithPassword({ email, password });

      if (error) throw error;
    },

    onSuccess: async () => {
      await supabase.auth.refreshSession();
      router.replace(APP_PATHS.COLLECT);
    },

    onError: error => {
      const errorMessage = getAuthErrorMessage(error);
      toast.error(errorMessage);
    },
  });

  /* 끝난 후에도 화면이 바뀔 때까지 막습니다 */
  return { signIn: signIn.mutate, isPending: signIn.isPending || signIn.isSuccess };
}