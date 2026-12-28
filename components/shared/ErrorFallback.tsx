'use client';

import { useRouter } from 'next/navigation';
import { useErrorBoundary } from 'react-error-boundary';
import Button from '@/components/shared/Button';
import StateMessage from '@/components/shared/StateMessage';

export interface IErrorFallback {
  featureName: string;
  message: string;
  error: Error;
}

export function ErrorFallback({ featureName, message, error }: IErrorFallback) {
  const router = useRouter();

  const { resetBoundary } = useErrorBoundary();

  const handleRetry = () => {
    console.error(`${featureName} 에러:`, error);
    /* 화면의 코드 파일을 받지 못한 오류는 React가 기억하고 있어 다시 그려도 같습니다. 페이지를 새로 엽니다 */
    if (error.message.startsWith('Failed to load chunk'))
      return window.location.reload();
    resetBoundary();
  };

  return (
    /* 휴대폰의 지도 탭처럼 누르기를 통과시키는 칸에서도 읽고 누를 수 있어야 합니다 */
    <div data-covers-map data-hides-clouds className="pointer-events-auto">
      <StateMessage title={message} onRetryAction={handleRetry}>
        <Button
          variant="ghost"
          text="페이지 새로고침"
          onClick={() => router.refresh()}
        />
      </StateMessage>

      {/* 개발 환경에서만 에러 상세 정보 표시 */}
      {process.env.NODE_ENV === 'development' && (
        <details className="px-[22px] text-xs text-ink-muted">
          <summary className="cursor-pointer">에러 상세 정보</summary>
          <pre className="mt-2 overflow-auto text-left">{error.message}</pre>
        </details>
      )}
    </div>
  );
}
