'use client';

import Link from 'next/link';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSignUp } from '@/hooks/supabase/authentication';
import { signUpFormSchema, SignUpFormData } from '@/schema/auth';
import { APP_PATHS } from '@/lib/paths';
import SocialSignInButtons from '@/components/signin/SocialSignInButtons';
import InputField from '@/components/shared/InputField';
import Button from '@/components/shared/Button';

export default function SignUpForm() {
  const { signUp, isPending } = useSignUp();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpFormData>({
    resolver: zodResolver(signUpFormSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  return (
    <>
      <form
        method="post"
        noValidate
        className="mb-3.5 flex flex-col gap-4"
        onSubmit={handleSubmit(data => signUp(data))}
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
              placeholder="영문과 숫자 6자 이상"
              autoComplete="new-password"
              disabled={isPending}
              isError={errors.password?.message}
            />
          )}
        />
        <Button
          type="submit"
          text="가입하기"
          pendingText="가입하는 중…"
          isPending={isPending}
        />
      </form>
      <SocialSignInButtons />

      <div className="mt-3.5 flex flex-col items-center text-center text-[14.5px] text-ink-muted">
        <p>만 14세 이상만 가입할 수 있습니다.</p>
        <p>이메일은 로그인과 계정 관리에만 씁니다.</p>
        {/* 입력하던 내용이 사라지지 않게 새 탭으로 엽니다 */}
        <Link
          href={APP_PATHS.PRIVACY}
          target="_blank"
          className="flex h-11 items-center px-2 underline underline-offset-4"
        >
          개인정보 처리방침
          <span className="sr-only"> (새 탭)</span>
        </Link>
      </div>

      <p className="flex items-center justify-center text-base text-ink-muted">
        이미 계정이 있나요?
        <Link
          href={APP_PATHS.SIGNIN}
          className="flex h-11 items-center px-2 font-bold text-ink"
        >
          로그인
        </Link>
      </p>
    </>
  );
}
