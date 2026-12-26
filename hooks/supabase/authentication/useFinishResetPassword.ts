import { useMutation } from '@tanstack/react-query';
import { createBrowserSupabaseClient } from '@/utils/supabase/client';
import { getAuthErrorMessage } from '@/utils/shared/authError';
import { CONSOLE_ERROR } from '@/utils/constants/messages';
import { toast } from 'react-toastify';

export function useFinishResetPassword() {
  const supabase = createBrowserSupabaseClient();

  const finishResetPassword = useMutation({
    mutationFn: async (newPassword: string) => {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) throw error;
    },
    onSuccess: async () => {
      await supabase.auth.signOut();
    },
    onError: error => {
      console.error(CONSOLE_ERROR.RESET_PASSWORD, error);
      const errorMessage = getAuthErrorMessage(error);
      toast.error(errorMessage);
    },
  });

  /* 끝난 후에도 화면이 바뀔 때까지 막습니다 */
  return { finishResetPassword: finishResetPassword.mutate, isPending: finishResetPassword.isPending || finishResetPassword.isSuccess };
}