import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface IFieldLabel {
  children: ReactNode;
  /** 입력칸의 id. 별점이나 분위기처럼 여러 항목의 묶음이면 비우고 id를 씁니다 */
  htmlFor?: string;
  /** 묶음이 aria-labelledby로 가리킬 id */
  id?: string;
  /** 필수·선택 표시. 구분이 필요 없는 폼에서는 비웁니다 */
  requirement?: 'required' | 'optional';
  /** 오른쪽에 적는 글자 수 */
  count?: { current: number; max: number };
}

/** 입력칸의 라벨. 필수·선택 표시와 글자 수가 붙습니다 */
export function FieldLabel({
  children,
  htmlFor,
  id,
  requirement,
  count,
}: IFieldLabel) {
  const Tag = htmlFor ? 'label' : 'span';

  return (
    <div className="mb-2 flex items-center justify-between text-[15px] font-[650]">
      <span className="flex items-center gap-[7px]">
        <Tag htmlFor={htmlFor} id={id}>
          {children}
        </Tag>
        {requirement && (
          <span
            className={cn(
              'rounded-[5px] px-[7px] pt-px pb-0.5 text-[13px]',
              requirement === 'required'
                ? 'bg-cta text-cta-ink'
                : 'border border-hair text-ink-muted',
            )}
          >
            {requirement === 'required' ? '필수' : '선택'}
          </span>
        )}
      </span>
      {count && (
        <span
          className={cn(
            'text-[13.5px] font-medium tabular-nums',
            count.current > count.max ? 'text-danger' : 'text-ink-muted',
          )}
        >
          {count.current}/{count.max}
        </span>
      )}
    </div>
  );
}

export interface IFieldError {
  /** 입력칸이 aria-describedby로 가리킬 id */
  id: string;
  children?: ReactNode;
}

/** 입력칸 바로 아래의 오류 문구 */
export function FieldError({ id, children }: IFieldError) {
  if (!children) return null;

  return (
    <p
      id={id}
      role="alert"
      className="mt-[7px] text-[14.5px] font-semibold text-danger"
    >
      {children}
    </p>
  );
}
