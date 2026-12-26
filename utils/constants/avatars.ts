import type { AvatarKey } from '@/types/supabase/user';

/** 캐릭터의 한글 이름. 고르는 화면에 이 순서로 나옵니다. 그림은 IMAGE_PATHS.AVATAR입니다 */
export const AVATAR_LABELS: Record<AvatarKey, string> = {
  explorer: '탐험가',
  swordsman: '검사',
  poodle: '푸들',
  artist: '예술가',
  influencer: 'SNS 스타',
  rider: '라이더',
  barista: '바리스타',
  developer: '개발자',
};

export const AVATAR_KEYS = Object.keys(AVATAR_LABELS) as [
  AvatarKey,
  ...AvatarKey[],
];

export const DEFAULT_AVATAR: AvatarKey = 'explorer';

/** DB에서 읽은 값을 캐릭터로 바꿉니다. 모르는 값이면 탐험가입니다 */
export const toAvatarKey = (value: string | null | undefined): AvatarKey =>
  AVATAR_KEYS.find(key => key === value) ?? DEFAULT_AVATAR;
