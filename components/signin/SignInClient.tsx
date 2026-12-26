'use client';

import { useState } from 'react';
import ResetPasswordRequestForm from '@/components/signin/ResetPasswordRequestForm';
import SignInForm from '@/components/signin/SignInForm';
import AuthShell from '@/components/shared/AuthShell';
import Button from '@/components/shared/Button';
import { FieldError } from '@/components/shared/Field';

export interface ISignInClient {
  /** 구글이나 카카오 로그인을 마치지 못하고 돌아왔는지 */
  hasSocialError: boolean;
}

export default function SignInClient({ hasSocialError }: ISignInClient) {
  const [view, setView] = useState<'signIn' | 'resetRequest' | 'resetSent'>(
    'signIn',
  );

  const goToSignIn = () => setView('signIn');

  if (view === 'resetRequest')
    return (
      <AuthShell
        title="비밀번호 재설정"
        description="가입한 이메일 주소를 입력하면 비밀번호를 다시 정할 수 있는 링크를 보내 드립니다."
      >
        <ResetPasswordRequestForm
          onBackAction={goToSignIn}
          onSuccessAction={() => setView('resetSent')}
        />
      </AuthShell>
    );

  if (view === 'resetSent')
    return (
      <AuthShell
        title="이메일을 확인해 주세요"
        description="비밀번호 재설정 링크를 보냈습니다. 메일이 오지 않았으면 스팸함도 확인해 주세요."
      >
        <Button text="로그인으로 돌아가기" onClick={goToSignIn} />
      </AuthShell>
    );

  return (
    <AuthShell title="로그인">
      {hasSocialError && (
        <div className="-mt-2 pb-5">
          <FieldError id="social-signin-error">
            로그인하지 못했습니다. 다시 시도해 주세요.
          </FieldError>
        </div>
      )}
      <SignInForm onResetPasswordAction={() => setView('resetRequest')} />
    </AuthShell>
  );
}
