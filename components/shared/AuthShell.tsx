'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import ScreenHeader from '@/components/shared/ScreenHeader';
import Sky from '@/components/shared/Sky';
import { APP_PATHS } from '@/lib/paths';

export interface IAuthShell {
  title: string;
  description?: ReactNode;
  /** 닫기 버튼. 이름표 만들기처럼 마쳐야 앱을 쓸 수 있는 화면에서는 뺍니다 */
  hasClose?: boolean;
  /** 화면이 바뀌면서 누른 버튼이 사라졌을 때. 초점을 이 화면으로 옮겨 제목부터 읽습니다 */
  shouldFocus?: boolean;
  children: ReactNode;
}

/** 로그인, 회원가입, 비밀번호 재설정, 이름표 만들기의 틀. 닫으면 수집 탭으로 갑니다 */
export default function AuthShell({
  title,
  description,
  hasClose = true,
  shouldFocus = false,
  children,
}: IAuthShell) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (shouldFocus) panelRef.current?.focus();
  }, [shouldFocus, title]);

  return (
    <div className="on-backdrop relative isolate min-h-dvh wrap-break-word break-keep text-ink md:pt-[8vh]">
      {/* 문서가 스크롤되어도 하늘은 그대로입니다. lvh는 주소창이 접혔을 때의 높이입니다 */}
      <Sky className="fixed inset-x-0 top-0 -z-10 h-lvh" />
      <div
        ref={panelRef}
        role="group"
        aria-label={title}
        tabIndex={-1}
        className="mx-auto w-full max-w-[390px] pb-10 outline-none"
      >
        <ScreenHeader title={title}>
          {hasClose && (
            /* 로그인 전에 미리 받아 둔 수집 탭이 있으면, 로그인한 후의 이동이 그것을 쓸 수 있어 끕니다 */
            <Link
              href={APP_PATHS.COLLECT}
              prefetch={false}
              aria-label="닫기"
              className="flex size-11 items-center justify-center"
            >
              <X aria-hidden strokeWidth={1.8} />
            </Link>
          )}
        </ScreenHeader>
        <div className="px-[22px]">
          {description && (
            <p className="pb-5 text-base text-ink-muted">{description}</p>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
