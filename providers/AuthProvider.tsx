'use client';

import { ReactNode, useEffect, useRef, useMemo } from 'react';
import type { Session } from '@supabase/supabase-js';
import { createBrowserSupabaseClient } from '@/utils/supabase/client';
import { useUserStore } from '@/stores';
import { toAvatarKey } from '@/utils/constants/avatars';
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

  useEffect(() => {
    /* /test/session이 넣은 가짜 사용자를 지우지 않습니다 */
    if (
      process.env.NODE_ENV === 'development' &&
      document.cookie.includes('testSession=')
    )
      return;

    /* 조회하지 못한 것은 값이 없는 것이 아니므로 이름표는 지금 값을 그대로 둡니다 */
    const loadUserInfo = async (userId: string) => {
      const { data, error } = await supabase
        .from('user')
        .select('admin, nickname, avatar')
        .eq('user_id', userId)
        .maybeSingle();

      /* 기다리는 동안 로그아웃했거나 다른 계정으로 바뀌었습니다 */
      if (useUserStore.getState().userId !== userId) return;

      if (error) {
        console.error(CONSOLE_ERROR.CHECK_ADMIN, error.message);
        setIsAdmin(false);
        return;
      }

      setIsAdmin(data?.admin === true);
      setUserNickname(data?.nickname ?? null);
      setUserAvatar(toAvatarKey(data?.avatar));
    };

    const applySession = (session: Session) => {
      /* 이전 계정의 이름표가 남지 않게 합니다 */
      if (useUserStore.getState().userId !== session.user.id) resetUser();

      setSession(session);
      setUserId(session.user.id);
      setUserEmail(session.user.email ?? '');
    };

    const initializeUser = async () => {
      if (isInitialized.current) return;

      const { data: { session } } = await supabase.auth.getSession();

      if (session?.user) {
        applySession(session);
        setIsAuthReady(true);
        await loadUserInfo(session.user.id);
      } else setIsAuthReady(true);

      isInitialized.current = true;
    };

    initializeUser();

    const {
      data: { subscription: authListener },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        applySession(session);

        /* 기다리면 안 됩니다. auth-js가 잠금을 쥔 채 이 콜백이 끝나기를 기다리고, 조회는 그 잠금을 기다려 서로 멈춥니다 */
        if (event === 'SIGNED_IN') void loadUserInfo(session.user.id);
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