'use client';

import { useState } from 'react';
import ResetPasswordRequestForm from '@/components/signin/ResetPasswordRequestForm';
import SignInForm from '@/components/signin/SignInForm';
import AuthShell from '@/components/shared/AuthShell';
import Button from '@/components/shared/Button';
import { FieldError } from '@/components/shared/Field';

export interface ISignInClient {
  /** 로그인이나 메일의 링크를 마치지 못하고 돌아온 이유(?error=) */
  error?: string;
}

const NOTICES = [
  {
    code: 'social',
    text: '로그인하지 못했습니다. 다시 시도해 주세요.',
    isError: true,
  },
  {
    code: 'recovery',
    text: '재설정 링크를 열지 못했습니다. 링크를 요청한 브라우저에서 열거나, 비밀번호 재설정을 다시 요청해 주세요.',
    isError: true,
  },
  {
    code: 'confirm',
    text: '이메일 인증을 마쳤다면 로그인해 주세요. 로그인되지 않으면 다시 가입해 주세요.',
    isError: false,
  },
];

export default function SignInClient({ error }: ISignInClient) {
  const [view, setView] = useState<'signIn' | 'resetRequest' | 'resetSent'>(
    'signIn',
  );
  const [hasReturned, setHasReturned] = useState(false);

  const notice = NOTICES.find(({ code }) => code === error);

  const goToSignIn = () => {
    setView('signIn');
    setHasReturned(true);
  };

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
        shouldFocus
        title="이메일을 확인해 주세요"
        description="비밀번호 재설정 링크를 보냈습니다. 메일이 오지 않았으면 스팸함도 확인해 주세요."
      >
        <Button text="로그인으로 돌아가기" onClick={goToSignIn} />
      </AuthShell>
    );

  return (
    <AuthShell
      title="로그인"
      description={notice && !notice.isError ? notice.text : undefined}
      shouldFocus={hasReturned}
    >
      {notice?.isError && (
        <div className="-mt-2 pb-5">
          <FieldError id="signin-error">{notice.text}</FieldError>
        </div>
      )}
      <SignInForm onResetPasswordAction={() => setView('resetRequest')} />
    </AuthShell>
  );
}
