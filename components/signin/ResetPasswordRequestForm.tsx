'use client';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRequestResetPassword } from '@/hooks/supabase/authentication';
import {
  resetPasswordRequestSchema,
  ResetPasswordRequestData,
} from '@/schema/auth';
import InputField from '@/components/shared/InputField';
import Button from '@/components/shared/Button';

export interface IResetPasswordRequestForm {
  onBackAction: () => void;
  onSuccessAction: () => void;
}

export default function ResetPasswordRequestForm({
  onBackAction,
  onSuccessAction,
}: IResetPasswordRequestForm) {
  const { requestResetPassword, isPending } = useRequestResetPassword();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordRequestData>({
    resolver: zodResolver(resetPasswordRequestSchema),
    defaultValues: {
      email: '',
    },
  });

  const onFormSubmit = ({ email }: ResetPasswordRequestData) =>
    requestResetPassword(email.trim(), { onSuccess: onSuccessAction });

  return (
    <form
      method="post"
      noValidate
      className="flex flex-col"
      onSubmit={handleSubmit(onFormSubmit)}
    >
      <Controller
        name="email"
        control={control}
        render={({ field }) => (
          <InputField
            {...field}
            /* 로그인 화면에서 누른 버튼이 사라지므로 초점을 옮깁니다 */
            autoFocus
            type="email"
            label="이메일"
            placeholder="이메일 주소"
            autoComplete="email"
            disabled={isPending}
            isError={errors.email?.message}
          />
        )}
      />
      <Button
        type="submit"
        text="재설정 링크 보내기"
        pendingText="보내는 중…"
        isPending={isPending}
        customClassName="mt-4"
      />
      <Button
        variant="ghost"
        text="로그인으로 돌아가기"
        onClick={onBackAction}
      />
    </form>
  );
}
