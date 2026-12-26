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
    resetBoundary();
  };

  return (
    <>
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
    </>
  );
}
