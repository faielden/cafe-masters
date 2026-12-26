'use client';

import Button from '@/components/shared/Button';
import { signInWithGoogle } from '@/utils/supabase/signInWithGoogle';
import { signInWithKakao } from '@/utils/supabase/signInWithKakao';

/* 두 회사가 정한 색이라 테마가 바뀌어도 그대로입니다 */
function GoogleIcon() {
  return (
    <svg aria-hidden viewBox="0 0 48 48" className="size-5">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

function KakaoIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className="size-5">
      <path d="M12 3.5C6.75 3.5 2.5 6.86 2.5 11c0 2.68 1.78 5.03 4.45 6.35l-.9 3.3c-.08.3.25.53.51.36l3.93-2.6c.49.06 1 .09 1.51.09 5.25 0 9.5-3.36 9.5-7.5S17.25 3.5 12 3.5z" />
    </svg>
  );
}

/** 구글과 카카오로 로그인. 처음이면 같은 버튼으로 가입됩니다 */
export default function SocialSignInButtons() {
  return (
    <div className="flex flex-col gap-2.5">
      <Button
        onClick={() => signInWithGoogle()}
        customClassName="bg-white text-[16.5px] text-[#1f1f1f] ring-1 ring-[#c7ccd6] ring-inset"
      >
        <GoogleIcon />
        구글로 계속하기
      </Button>
      <Button
        onClick={() => signInWithKakao()}
        customClassName="bg-[#fee500] text-[16.5px] text-[#191919]"
      >
        <KakaoIcon />
        카카오로 계속하기
      </Button>
    </div>
  );
}
