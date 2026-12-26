'use client';

import { useId } from 'react';
import AvatarImage from '@/components/profile/AvatarImage';
import type { AvatarKey } from '@/types/supabase/user';
import { AVATAR_KEYS, AVATAR_LABELS } from '@/utils/constants/avatars';

export interface IAvatarPicker {
  value: AvatarKey;
  onChangeAction: (avatar: AvatarKey) => void;
  /** 라벨(FieldLabel)의 id. 없으면 '캐릭터'로 읽습니다 */
  labelledBy?: string;
}

/** 캐릭터 8명 중에서 고르기. 네이티브 라디오라서 방향키로 고를 수 있습니다 */
export default function AvatarPicker({
  value,
  onChangeAction,
  labelledBy,
}: IAvatarPicker) {
  const name = useId();

  return (
    <div
      role="radiogroup"
      aria-label={labelledBy ? undefined : '캐릭터'}
      aria-labelledby={labelledBy}
      className="grid grid-cols-4 gap-x-2.5 gap-y-3.5 py-1.5"
    >
      {AVATAR_KEYS.map(avatar => (
        <label
          key={avatar}
          className="relative cursor-pointer text-center text-sm font-semibold"
        >
          <input
            type="radio"
            name={name}
            value={avatar}
            checked={avatar === value}
            onChange={() => onChangeAction(avatar)}
            className="peer sr-only"
          />
          <AvatarImage
            avatar={avatar}
            className="h-21 w-full rounded-[10px] bg-[oklch(62%_.055_268)] outline-offset-2 outline-cta peer-checked:outline-3"
          />
          <span className="mt-2 block text-ink-muted decoration-2 underline-offset-4 peer-checked:text-ink peer-focus-visible:underline">
            {AVATAR_LABELS[avatar]}
          </span>
        </label>
      ))}
    </div>
  );
}
