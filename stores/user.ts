import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Session } from '@supabase/supabase-js';
import type { AvatarKey } from '@/types/supabase/user';
import { DEFAULT_AVATAR } from '@/utils/constants/avatars';

interface IUserStore {
  // 인증 상태
  session: Session | null;
  /** 앱을 연 후 첫 세션 확인을 마쳤는지. 저장하지 않습니다 */
  isAuthReady: boolean;

  // 유저 정보 상태
  userId: string;
  userEmail: string;
  userNickname: string | null;
  userAvatar: AvatarKey;
  isAdmin: boolean;

  // 인증 액션
  setSession: (session: Session | null) => void;
  setIsAuthReady: (isAuthReady: boolean) => void;

  // 유저 정보 액션
  setUserId: (userId: string) => void;
  setUserEmail: (userEmail: string) => void;
  setUserNickname: (nickname: string | null) => void;
  setUserAvatar: (avatar: AvatarKey) => void;
  setIsAdmin: (isAdmin: boolean) => void;

  // 유저 정보 초기화
  resetUser: () => void;
}

export const useUserStore = create<IUserStore>()(
  persist(
    set => ({
      // 인증 상태 초기값
      session: null,
      isAuthReady: false,

      // 유저 상태 초기값
      userId: '',
      userEmail: '',
      userNickname: null,
      userAvatar: DEFAULT_AVATAR,
      isAdmin: false,

      // 인증 설정
      setSession: session => set({ session }),
      setIsAuthReady: isAuthReady => set({ isAuthReady }),

      // 유저 정보 설정
      setUserId: userId => set({ userId }),
      setUserEmail: userEmail => set({ userEmail }),
      setUserNickname: nickname => set({ userNickname: nickname }),
      setUserAvatar: avatar => set({ userAvatar: avatar }),
      setIsAdmin: isAdmin => set({ isAdmin }),

      // 유저 정보 초기화 (로그아웃 시 사용)
      resetUser: () => set({
        session: null,
        userId: '',
        userEmail: '',
        userNickname: null,
        userAvatar: DEFAULT_AVATAR,
        isAdmin: false,
      }),
    }),
    {
      name: 'userStore',
      // 보안: session은 localStorage 저장 제외 (메모리에만 존재)
      partialize: state => ({
        userId: state.userId,
        userEmail: state.userEmail,
        userNickname: state.userNickname,
        userAvatar: state.userAvatar,
        isAdmin: state.isAdmin,
      }),
    },
  ),
);