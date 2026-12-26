import { z } from 'zod';
import { AVATAR_KEYS } from '@/utils/constants/avatars';

/** 이름표 스키마. 서버 액션도 이 규칙으로 다시 검사합니다 */
export const profileSetupSchema = z.object({
    nickname: z
        .string()
        .min(2, '닉네임은 최소 2자 이상이어야 합니다')
        .max(10, '닉네임은 최대 10자까지 입력 가능합니다')
        .regex(
            /^[가-힣a-zA-Z0-9]+$/,
            '닉네임은 한글, 영문, 숫자만 입력 가능합니다'
        ),
    avatar: z.enum(AVATAR_KEYS),
});

export type ProfileSetupData = z.infer<typeof profileSetupSchema>;
