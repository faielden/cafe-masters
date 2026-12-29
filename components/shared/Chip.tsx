import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { SEALED_MATERIAL, type MaterialKey } from '@/utils/shared/card';
import { getMaterialClass } from '@/utils/shared/material';
import '@/app/card-styles.css';

export interface IChip {
  children: ReactNode;
  isOn: boolean;
  onClick: () => void;
  /** 이름 옆의 개수. 0이면 흐리고 켤 수 없습니다. 이미 켜진 것은 0이 되어도 끌 수 있습니다 */
  count?: number;
  /** 재질의 색 견본 */
  swatch?: MaterialKey;
  className?: string;
}

/** 켜고 끄는 버튼 */
export default function Chip({
  children,
  isOn,
  onClick,
  count,
  swatch,
  className,
}: IChip) {
  return (
    <button
      type="button"
      aria-pressed={isOn}
      disabled={count === 0 && !isOn}
      onClick={onClick}
      className={cn(
        'flex h-11 cursor-pointer items-center gap-1.5 rounded-[10px] border px-3 text-[15px] font-semibold whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-45',
        isOn
          ? 'border-cta bg-cta text-cta-ink'
          : 'border-line bg-field text-ink',
        className,
      )}
    >
      {swatch && (
        <i
          aria-hidden
          className={cn(
            'h-5 w-3.5 shrink-0 rounded-[3px]',
            swatch === SEALED_MATERIAL
              ? 'border-t-[5px] border-[#35456b] bg-[#1c2233]'
              : getMaterialClass(swatch),
          )}
        />
      )}
      {children}
      {count !== undefined && (
        <span
          className={cn(
            'text-sm font-medium tabular-nums',
            isOn ? 'opacity-75' : 'text-ink-muted',
          )}
        >
          {count}
        </span>
      )}
    </button>
  );
}
