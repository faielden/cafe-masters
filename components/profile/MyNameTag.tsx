'use client';

import { useState } from 'react';
import AvatarPicker from '@/components/profile/AvatarPicker';
import NameTag from '@/components/profile/NameTag';
import TierGuide from '@/components/profile/TierGuide';
import BottomSheet from '@/components/shared/BottomSheet';
import Button from '@/components/shared/Button';
import { useCollectionCafes } from '@/hooks/supabase/collection';
import { useUpdateUserProfile } from '@/hooks/supabase/user';
import { useOverlay } from '@/hooks/ui/useOverlay';
import { useUserStore } from '@/stores';
import type { ISupabaseCollectionCafe } from '@/types/supabase/collection';
import type { AvatarKey } from '@/types/supabase/user';
import { getCardDate } from '@/utils/shared/card';
import { formatCollectedDate } from '@/utils/shared/date';
import { getTier } from '@/utils/shared/tier';

const getFirstCardDate = (cards: ISupabaseCollectionCafe[]): string => {
  const times = cards.map(card => Date.parse(getCardDate(card)));
  return formatCollectedDate(new Date(Math.min(...times)).toISOString());
};

export interface ICharacterForm {
  avatar: AvatarKey;
  onChangeAction: (avatar: AvatarKey) => void;
  onCloseAction: () => void;
}

/**
 * 캐릭터 고르기 창의 내용
 * @description 창이 닫히면 함께 사라집니다. 저장하는 동안 창을 닫으면 onSettled가 불리지 않아,
 * 늦게 온 응답이 그 사이에 연 다른 창을 닫지 않습니다.
 */
function CharacterForm({
  avatar,
  onChangeAction,
  onCloseAction,
}: ICharacterForm) {
  const savedAvatar = useUserStore(state => state.userAvatar);

  const { updateUserProfile, isPending } = useUpdateUserProfile();

  const handleChange = (picked: AvatarKey) => {
    if (!isPending) onChangeAction(picked);
  };

  /* 실패해도 닫습니다. 이름표가 원래 캐릭터로 돌아가고, 안내가 창에 가리지 않습니다 */
  const handleSave = () => {
    if (avatar === savedAvatar) return onCloseAction();
    updateUserProfile({ avatar }, { onSettled: onCloseAction });
  };

  return (
    <>
      <AvatarPicker value={avatar} onChangeAction={handleChange} />
      <Button
        text="이 캐릭터로 바꾸기"
        pendingText="바꾸는 중…"
        isPending={isPending}
        onClick={handleSave}
        customClassName="mt-4"
      />
    </>
  );
}

/** 로그인한 사용자의 이름표와, 거기서 여는 캐릭터·티어 창 */
export default function MyNameTag() {
  const userNickname = useUserStore(state => state.userNickname);
  const userEmail = useUserStore(state => state.userEmail);
  const userAvatar = useUserStore(state => state.userAvatar);

  const { overlay, openOverlay, closeOverlay } = useOverlay();
  const { collectionCafes, isPending, isError, refetch } = useCollectionCafes();

  /* 고르는 중인 캐릭터. 저장하지 않고 닫으면 버립니다 */
  const [pickedAvatar, setPickedAvatar] = useState<AvatarKey | null>(null);
  const isPicking = overlay === 'character';
  if (!isPicking && pickedAvatar) setPickedAvatar(null);

  const avatar = pickedAvatar ?? userAvatar;
  const count = collectionCafes.length;
  const tier = isPending || isError ? undefined : getTier(count);

  return (
    <>
      <NameTag
        avatar={avatar}
        nickname={userNickname ?? userEmail}
        tier={tier}
        onAvatarAction={() => openOverlay('character')}
        onTierAction={() => openOverlay('tier')}
        footer={
          isPending ? (
            <span>카드를 불러오는 중…</span>
          ) : isError ? (
            <>
              <span role="alert">카드 수를 불러오지 못했습니다</span>
              <button
                type="button"
                onClick={() => refetch()}
                className="-my-3 h-11 cursor-pointer px-1 font-semibold text-[#ede6d0] outline-[#ede6d0] focus-visible:outline-2"
              >
                다시 시도
              </button>
            </>
          ) : (
            <>
              <span>
                모은 카드{' '}
                <b className="ml-0.5 font-[650] text-[#ede6d0] tabular-nums">
                  {count}장
                </b>
              </span>
              {count > 0 && (
                <span>
                  첫 카드{' '}
                  <b className="ml-0.5 font-[650] text-[#ede6d0] tabular-nums">
                    {getFirstCardDate(collectionCafes)}
                  </b>
                </span>
              )}
            </>
          )
        }
      />

      <BottomSheet
        isOpen={isPicking}
        onCloseAction={closeOverlay}
        title="캐릭터 고르기"
      >
        <CharacterForm
          avatar={avatar}
          onChangeAction={setPickedAvatar}
          onCloseAction={closeOverlay}
        />
      </BottomSheet>

      <BottomSheet
        isOpen={overlay === 'tier'}
        onCloseAction={closeOverlay}
        title="티어"
      >
        <TierGuide currentTier={tier} />
      </BottomSheet>
    </>
  );
}
