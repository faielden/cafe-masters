import type { ReactNode } from 'react';
import Button from '@/components/shared/Button';

export interface IStateMessage {
  title: string;
  description?: ReactNode;
  /** 오류 화면. 있으면 '다시 시도' 버튼이 나오고 화면 낭독기가 바로 읽습니다 */
  onRetryAction?: () => void;
  /** 버튼 */
  children?: ReactNode;
}

/** 0건, 오류, 로그인 전처럼 보여 줄 내용이 없을 때의 안내 */
export default function StateMessage({
  title,
  description,
  onRetryAction,
  children,
}: IStateMessage) {
  return (
    <div
      role={onRetryAction ? 'alert' : undefined}
      className="mx-auto flex w-full max-w-[390px] flex-col items-center px-[22px] py-16 text-center"
    >
      <p className="text-xl font-bold tracking-[-.015em]">{title}</p>
      {description && (
        <p className="mt-2 text-base text-ink-muted">{description}</p>
      )}
      {(onRetryAction || children) && (
        <div className="mt-6 flex w-full flex-col gap-2.5">
          {onRetryAction && (
            <Button variant="line" text="다시 시도" onClick={onRetryAction} />
          )}
          {children}
        </div>
      )}
    </div>
  );
}
