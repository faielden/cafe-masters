'use client';

import { useRouter } from 'next/navigation';
import { useForm, useWatch, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'react-toastify';
import { useSignOut } from '@/hooks/supabase/authentication';
import { useUpdateUserProfile } from '@/hooks/supabase/user';
import { useAuthStatus } from '@/hooks/ui/useAuthStatus';
import { APP_PATHS } from '@/lib/paths';
import { ProfileSetupData, profileSetupSchema } from '@/schema/setup';
import { DEFAULT_AVATAR } from '@/utils/constants/avatars';
import { TOAST_ERROR, TOAST_SUCCESS } from '@/utils/constants/messages';
import { getTier } from '@/utils/shared/tier';
import AvatarPicker from '@/components/profile/AvatarPicker';
import NameTag from '@/components/profile/NameTag';
import AuthShell from '@/components/shared/AuthShell';
import Button from '@/components/shared/Button';
import { FieldLabel } from '@/components/shared/Field';
import InputField from '@/components/shared/InputField';

const AVATAR_LABEL_ID = 'name-tag-avatar';

/** 이름표 만들기. 닉네임이 없는 사용자가 로그인한 후 한 번 거칩니다 */
export default function OnBoardingClient() {
  const router = useRouter();
  const authStatus = useAuthStatus();

  const {
    updateUserProfile,
    isPending: isSaving,
    isSaved,
  } = useUpdateUserProfile();
  const { signOut, isPending: isSigningOut } = useSignOut();
  /* 저장한 후에도 화면이 바뀔 때까지 막습니다 */
  const isPending = isSaving || isSaved;

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ProfileSetupData>({
    resolver: zodResolver(profileSetupSchema),
    defaultValues: {
      nickname: '',
      avatar: DEFAULT_AVATAR,
    },
  });
  const [nickname, avatar] = useWatch({
    control,
    name: ['nickname', 'avatar'],
  });

  const onFormSubmit = (profile: ProfileSetupData) => {
    if (authStatus === 'signedOut') {
      toast.error(TOAST_ERROR.SIGNIN_REQUIRED);
      return router.replace(APP_PATHS.SIGNIN);
    }

    updateUserProfile(profile, {
      onSuccess: ({ success, message }) => {
        if (!success)
          return setError('nickname', { message }, { shouldFocus: true });

        toast.success(TOAST_SUCCESS.CREATE_NAME_TAG);
        /* 뒤로 가도 이 화면이 다시 나오지 않게 기록을 바꿉니다 */
        router.replace(APP_PATHS.COLLECT);
      },
    });
  };

  return (
    <AuthShell title="이름표 만들기" hasClose={false}>
      <NameTag
        avatar={avatar}
        nickname={nickname || '닉네임'}
        tier={getTier(0)}
      />
      <form
        method="post"
        noValidate
        className="mt-[18px] flex flex-col gap-4"
        onSubmit={handleSubmit(onFormSubmit)}
      >
        <Controller
          name="nickname"
          control={control}
          render={({ field }) => (
            <InputField
              {...field}
              type="text"
              label="닉네임"
              placeholder="한글, 영문, 숫자 2~10자"
              autoComplete="off"
              disabled={isPending}
              isError={errors.nickname?.message}
            />
          )}
        />
        <Controller
          name="avatar"
          control={control}
          render={({ field }) => (
            <div>
              <FieldLabel id={AVATAR_LABEL_ID}>캐릭터</FieldLabel>
              <AvatarPicker
                value={field.value}
                onChangeAction={field.onChange}
                labelledBy={AVATAR_LABEL_ID}
              />
            </div>
          )}
        />
        <p className="-my-2 text-center text-[14.5px] text-ink-muted">
          만 14세 이상만 가입할 수 있습니다.
        </p>
        <Button
          type="submit"
          text="시작하기"
          pendingText="저장하는 중…"
          isPending={isPending}
        />
      </form>
      {/* 다른 계정으로 잘못 로그인했을 때 나가는 길입니다 */}
      {authStatus === 'signedIn' && (
        <Button
          variant="ghost"
          text="로그아웃"
          pendingText="로그아웃하는 중…"
          isPending={isSigningOut}
          onClick={() => signOut()}
        />
      )}
    </AuthShell>
  );
}
