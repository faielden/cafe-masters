'use client';

import { useRouter } from 'next/navigation';
import ScreenHeader from '@/components/shared/ScreenHeader';
import { APP_PATHS } from '@/lib/paths';

/** 처리방침의 제목 줄. 프로필에서 왔으면 프로필로, 새 탭으로 열었으면 수집 탭으로 갑니다 */
export default function PrivacyHeader() {
  const router = useRouter();

  const handleBack = () =>
    window.history.length > 1
      ? router.back()
      : router.replace(APP_PATHS.COLLECT);

  return <ScreenHeader title="개인정보 처리방침" onBackAction={handleBack} />;
}
