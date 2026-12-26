'use client';

import { ReactNode, useEffect, useRef, useMemo } from 'react';
import { createBrowserSupabaseClient } from '@/utils/supabase/client';
import { useUserStore } from '@/stores';
import { DEFAULT_AVATAR, toAvatarKey } from '@/utils/constants/avatars';
import { CONSOLE_ERROR } from '@/utils/constants/messages';

export interface IAuthProvider {
  children: ReactNode;
}

export default function AuthProvider({ children }: IAuthProvider) {
  const supabase = useMemo(() => createBrowserSupabaseClient(), []);

  const setSession = useUserStore(state => state.setSession);
  const setIsAuthReady = useUserStore(state => state.setIsAuthReady);
  const setUserId = useUserStore(state => state.setUserId);
  const setUserEmail = useUserStore(state => state.setUserEmail);
  const setUserNickname = useUserStore(state => state.setUserNickname);
  const setUserAvatar = useUserStore(state => state.setUserAvatar);
  const setIsAdmin = useUserStore(state => state.setIsAdmin);
  const resetUser = useUserStore(state => state.resetUser);

  const isInitialized = useRef(false);

  const checkUserInfo = async (userId: string) => {
    const { data, error } = await supabase
      .from('user')
      .select('admin, nickname, avatar')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      console.error(CONSOLE_ERROR.CHECK_ADMIN, error.message);
      return { admin: false, nickname: null, avatar: DEFAULT_AVATAR };
    }

    return {
      admin: data?.admin === true,
      nickname: data?.nickname ?? null,
      avatar: toAvatarKey(data?.avatar),
    };
  };

  useEffect(() => {
    /* /test/session이 넣은 가짜 사용자를 지우지 않습니다 */
    if (
      process.env.NODE_ENV === 'development' &&
      document.cookie.includes('testSession=')
    )
      return;

    const initializeUser = async () => {
      if (isInitialized.current) return;

      const { data: { session } } = await supabase.auth.getSession();

      if (session?.user) {
        setSession(session);
        setUserId(session.user.id);
        setUserEmail(session.user.email ?? '');
        setIsAuthReady(true);

        const userInfo = await checkUserInfo(session.user.id);
        setIsAdmin(userInfo.admin);
        setUserNickname(userInfo.nickname);
        setUserAvatar(userInfo.avatar);
      } else setIsAuthReady(true);

      isInitialized.current = true;
    };

    initializeUser();

    const {
      data: { subscription: authListener },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        setSession(session);
        setUserId(session.user.id);
        setUserEmail(session.user.email ?? '');

        if (event === 'SIGNED_IN') {
          const userInfo = await checkUserInfo(session.user.id);
          setIsAdmin(userInfo.admin);
          setUserNickname(userInfo.nickname);
          setUserAvatar(userInfo.avatar);
        }
      } else {
        setSession(null);
        resetUser();
      }
    });

    return () => {
      authListener.unsubscribe();
    };
  }, [supabase, setSession, setIsAuthReady, setUserId, setUserEmail, setUserNickname, setUserAvatar, setIsAdmin, resetUser]);

  return children;
}