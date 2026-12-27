import { useUserStore } from '@/stores/user';

export type TAuthStatus = 'checking' | 'signedIn' | 'signedOut';

/** 로그인 상태. 첫 확인이 끝나기 전(checking)에는 로그인 전 화면을 보여 주지 않습니다 */
export const useAuthStatus = (): TAuthStatus =>
  useUserStore(({ isAuthReady, session }) => {
    if (!isAuthReady) return 'checking';
    return session ? 'signedIn' : 'signedOut';
  });
