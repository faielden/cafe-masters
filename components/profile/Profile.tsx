'use client';

import MyNameTag from '@/components/profile/MyNameTag';
import ProfileSettings from '@/components/profile/ProfileSettings';
import ProfileSkeleton from '@/components/profile/ProfileSkeleton';
import Button from '@/components/shared/Button';
import Pocket from '@/components/shared/card/Pocket';
import ScreenHeader from '@/components/shared/ScreenHeader';
import { useSignOut } from '@/hooks/supabase/authentication';
import { useAuthStatus } from '@/hooks/ui/useAuthStatus';
import { APP_PATHS } from '@/lib/paths';
import { goBack } from '@/utils/shared/navigation';

/** 로그인 전. 이름표 자리는 비어 있습니다 */
function GuestNameTag() {
  return (
    <>
      <Pocket className="isolate rounded-[14px] p-[9px] pb-[11px]">
        <p className="flex min-h-[186px] items-center justify-center rounded-[9px] border-2 border-dashed border-hair px-4 text-center text-base">
          {/* 빈 포켓의 글처럼 반사보다 위에 둡니다 */}
          <span className="relative z-1">아직 주인이 없는 바인더입니다</span>
        </p>
      </Pocket>
      <div className="flex flex-col gap-2.5 pt-[18px]">
        <Button href={APP_PATHS.SIGNIN} text="로그인" />
        <Button href={APP_PATHS.SIGNUP} variant="line" text="회원가입" />
      </div>
    </>
  );
}

function SignOutButton() {
  const { signOut, isPending } = useSignOut();

  return (
    <Button
      variant="ghost"
      text="로그아웃"
      pendingText="로그아웃하는 중…"
      isPending={isPending}
      onClick={() => signOut()}
    />
  );
}

/** 프로필 */
export default function Profile() {
  const authStatus = useAuthStatus();
  const isSignedIn = authStatus === 'signedIn';

  if (authStatus === 'checking') return <ProfileSkeleton />;

  return (
    <>
      <ScreenHeader
        title="프로필"
        onBackAction={() => goBack(APP_PATHS.COLLECTION)}
      />
      <div className="min-h-0 flex-1 overflow-y-auto px-[22px] pt-1 pb-4">
        <section aria-label="내 이름표" className="pb-3">
          {isSignedIn ? <MyNameTag /> : <GuestNameTag />}
        </section>
        <ProfileSettings />
        {isSignedIn && <SignOutButton />}
      </div>
    </>
  );
}
