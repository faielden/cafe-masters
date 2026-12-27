'use client';

import { useRouter } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createBrowserSupabaseClient } from '@/utils/supabase/client';
import { resetPasswordFormSchema, ResetPasswordFormData } from '@/schema/auth';
import { useFinishResetPassword } from '@/hooks/supabase/authentication';
import AuthShell from '@/components/shared/AuthShell';
import Button from '@/components/shared/Button';
import InputField from '@/components/shared/InputField';
import { APP_PATHS } from '@/lib/paths';

export default function ResetPasswordForm() {
  const supabase = createBrowserSupabaseClient();
  const router = useRouter();

  const { finishResetPassword, isPending } = useFinishResetPassword();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: {
      newPassword: '',
      newPasswordConfirm: '',
    },
  });

  const onFormSubmit = ({ newPassword }: ResetPasswordFormData) =>
    finishResetPassword(newPassword, {
      /* 바꾼 후에는 로그아웃되어 이 화면으로 돌아와도 다시 바꿀 수 없습니다 */
      onSuccess: () => router.replace(APP_PATHS.RESET_PASSWORD_COMPLETE),
    });

  const handleCancel = async () => {
    await supabase.auth.signOut();
    router.push(APP_PATHS.SIGNIN);
  };

  return (
    <AuthShell
      title="비밀번호 재설정"
      description="새로 쓸 비밀번호를 입력해 주세요."
    >
      <form
        method="post"
        noValidate
        className="flex flex-col gap-4"
        onSubmit={handleSubmit(onFormSubmit)}
      >
        <Controller
          name="newPassword"
          control={control}
          render={({ field }) => (
            <InputField
              {...field}
              type="password"
              label="새 비밀번호"
              placeholder="영문과 숫자 6자 이상"
              autoComplete="new-password"
              disabled={isPending}
              isError={errors.newPassword?.message}
            />
          )}
        />
        <Controller
          name="newPasswordConfirm"
          control={control}
          render={({ field }) => (
            <InputField
              {...field}
              type="password"
              label="비밀번호 확인"
              placeholder="비밀번호를 한 번 더 입력"
              autoComplete="new-password"
              disabled={isPending}
              isError={errors.newPasswordConfirm?.message}
            />
          )}
        />
        <Button
          type="submit"
          text="비밀번호 바꾸기"
          pendingText="바꾸는 중…"
          isPending={isPending}
        />
      </form>
      <Button variant="ghost" text="취소" onClick={handleCancel} />
    </AuthShell>
  );
}
