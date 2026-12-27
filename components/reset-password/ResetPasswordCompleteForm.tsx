'use client';

import { useRouter } from 'next/navigation';
import { createBrowserSupabaseClient } from '@/utils/supabase/client';
import AuthShell from '@/components/shared/AuthShell';
import Button from '@/components/shared/Button';
import { APP_PATHS } from '@/lib/paths';

export default function ResetPasswordCompleteForm() {
  const supabase = createBrowserSupabaseClient();
  const router = useRouter();

  const handleGoToSignIn = async () => {
    await supabase.auth.signOut();
    router.push(APP_PATHS.SIGNIN);
  };

  return (
    <AuthShell
      title="비밀번호를 바꿨습니다"
      description="새 비밀번호로 로그인해 주세요."
    >
      <Button text="로그인하러 가기" onClick={handleGoToSignIn} />
    </AuthShell>
  );
}
