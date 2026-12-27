'use client';

import { ReactNode, useEffect, useRef, useMemo } from 'react';
import { createBrowserSupabaseClient } from '@/utils/supabase/client';
import { useUserStore } from '@/stores';
import { CONSOLE_ERROR } from '@/utils/constants/messages';

export interface IAuthProvider {
  children: ReactNode;
}

export default function AuthProvider({ children }: IAuthProvider) {
  const supabase = useMemo(() => createBrowserSupabaseClient(), []);

  const setSession = useUserStore(state => state.setSession);
  const setUserId = useUserStore(state => state.setUserId);
  const setUserEmail = useUserStore(state => state.setUserEmail);
  const setUserNickname = useUserStore(state => state.setUserNickname);
  const setUserGender = useUserStore(state => state.setUserGender);
  const setIsAdmin = useUserStore(state => state.setIsAdmin);
  const resetUser = useUserStore(state => state.resetUser);

  const isInitialized = useRef(false);

  const checkUserInfo = async (userId: string) => {
    const { data, error } = await supabase
      .from('user')
      .select('admin, nickname, gender')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      console.error(CONSOLE_ERROR.CHECK_ADMIN, error.message);
      return { admin: false, nickname: null, gender: null };
    }

    return {
      admin: data?.admin === true,
      nickname: data?.nickname ?? null,
      gender: (data?.gender as 'male' | 'female' | null) ?? null,
    };
  };

  useEffect(() => {
    const loadUserInfo = async (userId: string) => {
      const userInfo = await checkUserInfo(userId);

      /* 기다리는 동안 로그아웃했거나 다른 계정으로 바뀌었습니다 */
      if (useUserStore.getState().userId !== userId) return;

      setIsAdmin(userInfo.admin);
      setUserNickname(userInfo.nickname);
      setUserGender(userInfo.gender);
    };

    const initializeUser = async () => {
      if (isInitialized.current) return;

      const { data: { session } } = await supabase.auth.getSession();

      if (session?.user) {
        setSession(session);
        setUserId(session.user.id);
        setUserEmail(session.user.email ?? '');

        await loadUserInfo(session.user.id);
      }

      isInitialized.current = true;
    };

    initializeUser();

    const {
      data: { subscription: authListener },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        setSession(session);
        setUserId(session.user.id);
        setUserEmail(session.user.email ?? '');

        /* 콜백 안에서 조회를 기다리지 않습니다. auth-js는 콜백이 끝날 때까지 잠금을 풀지 않고, 조회는 그 잠금을 기다립니다 */
        if (event === 'SIGNED_IN') void loadUserInfo(session.user.id);
      } else {
        setSession(null);
        resetUser();
      }
    });

    return () => {
      authListener.unsubscribe();
    };
  }, [supabase, setSession, setUserId, setUserEmail, setUserNickname, setUserGender, setIsAdmin, resetUser]);

  return children;
}