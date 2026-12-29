'use client';

import Link from 'next/link';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSignIn } from '@/hooks/supabase/authentication';
import { signInFormSchema, SignInFormData } from '@/schema/auth';
import SocialSignInButtons from '@/components/signin/SocialSignInButtons';
import InputField from '@/components/shared/InputField';
import Button from '@/components/shared/Button';
import { APP_PATHS } from '@/lib/paths';

export interface ISignInForm {
  onResetPasswordAction: () => void;
}

export default function SignInForm({ onResetPasswordAction }: ISignInForm) {
  const { signIn, isPending } = useSignIn();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInFormData>({
    resolver: zodResolver(signInFormSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onFormSubmit = ({ email, password }: SignInFormData) =>
    signIn({ email: email.trim(), password });

  return (
    <>
      <form
        method="post"
        noValidate
        className="flex flex-col gap-4"
        onSubmit={handleSubmit(onFormSubmit)}
      >
        <Controller
          name="email"
          control={control}
          render={({ field }) => (
            <InputField
              {...field}
              type="email"
              label="이메일"
              placeholder="이메일 주소"
              autoComplete="email"
              disabled={isPending}
              isError={errors.email?.message}
            />
          )}
        />
        <Controller
          name="password"
          control={control}
          render={({ field }) => (
            <InputField
              {...field}
              type="password"
              label="비밀번호"
              placeholder="비밀번호"
              autoComplete="current-password"
              disabled={isPending}
              isError={errors.password?.message}
            />
          )}
        />
        <Button
          type="submit"
          text="로그인"
          pendingText="로그인하는 중…"
          isPending={isPending}
        />
      </form>

      <Button
        variant="ghost"
        text="비밀번호 재설정"
        onClick={onResetPasswordAction}
        customClassName="mb-3.5"
      />
      <SocialSignInButtons />

      <p className="mt-4 flex items-center justify-center text-base text-ink-muted">
        처음이신가요?
        <Link
          href={APP_PATHS.SIGNUP}
          className="flex h-11 items-center px-2 font-bold text-ink"
        >
          회원가입
        </Link>
      </p>
    </>
  );
}
