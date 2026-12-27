'use client';

import Link from 'next/link';
import { APP_PATHS } from '@/lib/paths';
import { pushPath } from '@/utils/shared/navigation';

export interface IPrivacyLink {
  className?: string;
}

/** 처리방침 창을 여는 링크. 보통의 누르기만 주소를 바꿔 열고, 새 탭으로 여는 누르기는 브라우저에 맡깁니다 */
export default function PrivacyLink({ className }: IPrivacyLink) {
  return (
    <Link
      href={APP_PATHS.PRIVACY}
      prefetch={false}
      onNavigate={event => {
        event.preventDefault();
        pushPath(APP_PATHS.PRIVACY);
      }}
      className={className}
    >
      개인정보 처리방침
    </Link>
  );
}
