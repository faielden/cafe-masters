'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useVerifyOtpCode } from '@/hooks/supabase/authentication';
import { otpFormSchema, OtpFormData } from '@/schema/auth';
import AuthShell from '@/components/shared/AuthShell';
import InputField from '@/components/shared/InputField';
import Button from '@/components/shared/Button';

export default function SignUpVerifyClient() {
  const router = useRouter();

  const [userEmail, setUserEmail] = useState<string>('');

  const { verifyOtpCode, verifyOtpPending } = useVerifyOtpCode();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<OtpFormData>({
    resolver: zodResolver(otpFormSchema),
    defaultValues: {
      otp: '',
    },
  });

  useEffect(() => {
    const email = sessionStorage.getItem('signup_email');
    if (!email) {
      router.replace('/signup');
      return;
    }

    /* sessionStorage는 서버 렌더에 없으므로 hydration 뒤에 한 번 읽어 고정합니다.
       useSyncExternalStore로 매 렌더 읽으면 인증 성공 시 키가 지워진 직후 화면이 비어 버립니다 */
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUserEmail(email);
  }, [router]);

  if (!userEmail) return null;

  return (
    <AuthShell
      title="인증 코드 입력"
      description={`${userEmail}로 보낸 6자리 인증 코드를 입력해 주세요.`}
    >
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={handleSubmit(({ otp }) =>
          verifyOtpCode({ email: userEmail, otp }),
        )}
      >
        <Controller
          name="otp"
          control={control}
          render={({ field }) => (
            <InputField
              {...field}
              type="text"
              label="인증 코드"
              placeholder="숫자 6자리"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              disabled={verifyOtpPending}
              isError={errors.otp?.message}
            />
          )}
        />
        <Button
          type="submit"
          text="인증하기"
          pendingText="확인하는 중…"
          isPending={verifyOtpPending}
        />
      </form>
      <Link
        href="/signup"
        className="flex h-12 items-center justify-center text-base font-[550] text-ink-muted"
      >
        처음으로 돌아가기
      </Link>
    </AuthShell>
  );
}
