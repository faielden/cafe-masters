'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundaryWrapper } from '@/components/shared/ErrorBoundaryWrapper';
import dynamic from 'next/dynamic';
import SideBarSkeleton from '@/components/shared/sidebar/SideBarSkeleton';
import KakaoMapFallback from '@/components/shared/sidebar/KakaoMapFallback';
import LazyProvider from '@/providers/LazyProvider';
import NavBar from '@/components/shared/NavBar';
import CollectionCafeCarousel from '@/components/collection/CollectionCafeCarousel';
import { PackOpeningProvider } from '@/components/opening/PackOpeningProvider';
import { useUIStore } from '@/stores/ui';
import 'react-toastify/dist/ReactToastify.css';

const ReactQueryDevtools = dynamic(() => import('@tanstack/react-query-devtools').then(mod => mod.ReactQueryDevtools), { ssr: false });
const ToastContainer = dynamic(() => import('react-toastify').then(mod => mod.ToastContainer), { ssr: false });
const KakaoMap = dynamic(() => import('@/components/shared/KaKaoMap'), { ssr: false, loading: () => <KakaoMapFallback /> });
const SideBar = dynamic(() => import('@/components/shared/sidebar/SideBar'), { ssr: false, loading: () => <SideBarSkeleton /> });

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
    };
    applyTheme(useUIStore.getState());

    return useUIStore.subscribe(applyTheme);
  }, []);

  const pathname = usePathname();

  const authPages = ['/signin', '/signup', '/reset-password', '/onboarding'];
  const shouldHideComponents = pathname === '/' || authPages.some(page => pathname.startsWith(page));
  const isDetailPage = pathname.includes('/detail/');

  return (
    <main className={`${shouldHideComponents ? "w-full" : "relative h-screen flex overflow-hidden"}`}>
      <LazyProvider>
        <QueryClientProvider client={queryClient}>
          <PackOpeningProvider>
            {!shouldHideComponents && (
              <div className={`fixed z-10 ${isDetailPage ? 'inset-0 sm:top-4 sm:right-4 sm:bottom-4 sm:left-[calc(24rem)] sm:rounded-3xl sm:shadow-md' : 'top-4 right-4 bottom-4 left-4 sm:left-[calc(24rem)] rounded-3xl shadow-md'} flex flex-col overflow-hidden ${!isDetailPage ? 'hidden sm:flex' : ''}`}>
                <NavBar />
                <KakaoMap />
              </div>
            )}

            {!shouldHideComponents && (
              <ErrorBoundaryWrapper featureName="사이드바" message="사이드바를 불러오는 중 에러가 발생했습니다.">
                <SideBar />
              </ErrorBoundaryWrapper>
            )}

            {children}

            {!shouldHideComponents && pathname === '/collection' && <CollectionCafeCarousel />}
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
        </QueryClientProvider>
      </LazyProvider>
    </main>
  );
}