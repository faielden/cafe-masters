'use client';

import React, { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import dynamic from 'next/dynamic';
import { usePathname, useSelectedLayoutSegment } from 'next/navigation';
import LazyProvider from '@/providers/LazyProvider';
import { PackOpeningProvider } from '@/components/opening/PackOpeningProvider';
/* dynamic으로 나누지 않습니다. 서버에서도 그리는 컴포넌트를 나누면 React가 hydration을 다시 할 때
   useId의 값이 서버와 어긋나, 이름을 id로 잇는 창과 입력칸을 화면 낭독기가 읽지 못합니다 */
import AppShell from '@/components/shared/shell/AppShell';
import PrivacySheet from '@/components/profile/PrivacySheet';
import { usePathMatcher } from '@/hooks/ui/usePathMatcher';
import { useUIStore } from '@/stores/ui';
import { applySky, SKY } from '@/utils/shared/sky';
import 'react-toastify/dist/ReactToastify.css';

const ReactQueryDevtools = dynamic(() => import('@tanstack/react-query-devtools').then(mod => mod.ReactQueryDevtools), { ssr: false });
const ToastContainer = dynamic(() => import('react-toastify').then(mod => mod.ToastContainer), { ssr: false });
/** /test/session의 고정 데이터와 가짜 사용자 */
const TestSession = dynamic(() => import('@/app/test/session/TestSession'), { ssr: false });

/** 재설계 전의 앱이 남긴 항목. mapStore에는 마지막으로 본 카페의 좌표가 들어 있습니다 */
const LEGACY_STORAGE_KEYS = ['mapStore', 'searchResultStore', 'filterStore'];

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: (failureCount, error) => {
              if (error?.name === 'NetworkError') return failureCount < 3;
              return false;
            },
            staleTime: 30 * 60 * 1000,
            gcTime: 60 * 60 * 1000,
            refetchOnWindowFocus: false,
            refetchOnReconnect: 'always',
          },
          mutations: {
            retry: false,
          },
        },
      }),
  );

  /* 렌더링에 쓰는 값은 hydration 동안 초기값(라이트)이라 그대로 반영하면 다크 화면이 번쩍입니다.
     저장된 값을 store에서 바로 읽습니다 */
  useEffect(() => {
    const applyTheme = ({ isDarkTheme }: { isDarkTheme: boolean }) => {
      document.documentElement.dataset.theme = isDarkTheme ? 'dark' : 'light';
      applySky(SKY);
    };
    applyTheme(useUIStore.getState());

    return useUIStore.subscribe(applyTheme);
  }, []);

  /* 앱을 켜 둔 채 시간대가 바뀐 후 돌아왔을 때 */
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') applySky(SKY);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () =>
      document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  /* 주소창의 색은 랜딩과 앱이 다릅니다 */
  const pathname = usePathname();
  useEffect(() => applySky(SKY), [pathname]);

  useEffect(() => {
    try {
      LEGACY_STORAGE_KEYS.forEach(key => localStorage.removeItem(key));
    } catch {
      /* 사이트 데이터를 막은 브라우저는 localStorage에 접근만 해도 예외를 던집니다. 지울 것도 없습니다 */
    }
  }, []);

  const { isApp } = usePathMatcher();
  /* 회원가입 위에 연 처리방침은 주소만 바뀌고 Next가 그리는 화면은 회원가입 그대로입니다. 그때는 셸을 그리지 않습니다 */
  const hasShell = useSelectedLayoutSegment() === '(app)' && isApp;

  return (
    <main className="w-full">
      <LazyProvider>
        <QueryClientProvider client={queryClient}>
          {/* 셸 밖에서도 떠 있어야, 위치를 재는 동안 랜딩으로 나간 수집을 취소합니다 */}
          <PackOpeningProvider>
            {/* 앱 화면의 page는 아무것도 그리지 않습니다. 셸이 주소를 보고 그립니다 */}
            {hasShell && <AppShell />}
            {children}
            <PrivacySheet />
          </PackOpeningProvider>

          <ToastContainer
            position="top-center"
            autoClose={2000}
            newestOnTop={false}
            draggable
            theme="light"
            limit={1}
          />

          {process.env.NODE_ENV === 'development' && (<ReactQueryDevtools initialIsOpen={false} />)}
          {process.env.NODE_ENV === 'development' && <TestSession />}
        </QueryClientProvider>
      </LazyProvider>
    </main>
  );
}