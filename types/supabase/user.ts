/** 이름표에 쓰는 캐릭터. DB의 user_avatar_check 제약과 같은 목록입니다 */
export type AvatarKey =
    | 'explorer'
    | 'swordsman'
    | 'poodle'
    | 'artist'
    | 'influencer'
    | 'rider'
    | 'barista'
    | 'developer';

/** Supabase 유저 */
export interface ISupabaseUser {
    user_id: string;
    admin: boolean;
    nickname: string | null;
    avatar: AvatarKey;
    created_at: string;
}
