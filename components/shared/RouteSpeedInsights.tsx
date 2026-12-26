'use client';

import { computeRoute, SpeedInsights } from '@vercel/speed-insights/react';
import { usePathMatcher } from '@/hooks/ui/usePathMatcher';
import { usePathname } from 'next/navigation';

/**
 * 화면마다 묶어서 보내는 속도 측정
 * @description 기본 컴포넌트는 useParams로 경로를 묶는데, 서버에 다녀오지 않는 이동(pushPath)에서는 이 값이
 * 바뀌지 않아 카드마다 다른 경로로 집계됩니다. 주소에서 직접 읽어 /collection/detail/[id]로 보냅니다.
 */
export default function RouteSpeedInsights() {
  const pathname = usePathname();
  const { detailId } = usePathMatcher();

  return (
    <SpeedInsights
      framework="next"
      route={computeRoute(pathname, detailId ? { id: detailId } : {})}
    />
  );
}
