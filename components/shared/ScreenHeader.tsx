import type { ReactNode } from 'react';
import { ChevronLeft } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface IScreenHeader {
  /** 카드 상세처럼 카드가 제목을 대신하는 화면에서는 비웁니다 */
  title?: string;
  /** 제목 옆의 개수 */
  count?: number;
  onBackAction?: () => void;
  /** 오른쪽 버튼 자리 */
  children?: ReactNode;
}

/** 화면 맨 위의 제목 줄 */
export default function ScreenHeader({
  title,
  count,
  onBackAction,
  children,
}: IScreenHeader) {
  return (
    <header
      className={cn(
        'flex min-h-15 shrink-0 items-center gap-0.5 py-2 pr-3.5',
        onBackAction ? 'pl-2' : 'pl-[22px]',
      )}
    >
      {onBackAction && (
        <button
          type="button"
          aria-label="뒤로 가기"
          onClick={onBackAction}
          className="flex size-11 shrink-0 cursor-pointer items-center justify-center"
        >
          <ChevronLeft aria-hidden strokeWidth={1.8} />
        </button>
      )}
      {title && (
        <h1 className="truncate text-[21px] font-bold tracking-[-.015em]">
          {title}
          {count !== undefined && (
            <span className="ml-1.5 font-[550] text-ink-muted">{count}</span>
          )}
        </h1>
      )}
      <div className="ml-auto flex shrink-0 items-center">{children}</div>
    </header>
  );
}
