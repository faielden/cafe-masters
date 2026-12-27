'use client';

import Button from '@/components/shared/Button';
import { useCurrentLocation } from '@/hooks/ui/useCurrentLocation';

/** 앱을 켜 둔 채 카페까지 걸어온 사용자가 위치를 다시 재는 버튼 */
export default function LocateAgainButton() {
  const { status, locate } = useCurrentLocation();

  return (
    <Button
      variant="ghost"
      text="위치 다시 찾기"
      pendingText="위치 확인 중…"
      isPending={status === 'locating'}
      onClick={() => void locate({ isFresh: true })}
    />
  );
}
