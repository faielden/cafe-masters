'use client';

import { useId, type ChangeEvent, type ComponentProps } from 'react';
import {
  FieldError,
  FieldLabel,
  type IFieldLabel,
} from '@/components/shared/Field';
import { cn } from '@/lib/cn';
import { handleSafeInput } from '@/utils/shared/safeInput';

export interface ITextAreaField
  extends Omit<ComponentProps<'textarea'>, 'value' | 'maxLength'> {
  label: string;
  value: string;
  requirement?: IFieldLabel['requirement'];
  /** 라벨 오른쪽에 글자 수를 보여 줍니다. 넘게 적어도 막지 않고, 막는 것은 폼 스키마가 합니다 */
  maxCount?: number;
  isError?: string;
  dataTestId?: string;
}

/**
 * 여러 줄 입력칸
 * @description 적는 만큼 높이가 늘어납니다. disabled는 제출하는 동안처럼 잠깐 막을 때 쓰고,
 * 초점을 잃지 않도록 읽기 전용으로 만듭니다.
 */
export default function TextAreaField({
  label,
  value,
  requirement,
  maxCount,
  isError,
  dataTestId,
  id,
  disabled,
  readOnly,
  onChange,
  className,
  ...props
}: ITextAreaField) {
  const fallbackId = useId();
  const fieldId = id ?? fallbackId;
  const errorId = `${fieldId}-error`;

  const handleSecureChange = (e: ChangeEvent<HTMLTextAreaElement>) =>
    handleSafeInput(e.target.value, safeValue =>
      onChange?.({
        ...e,
        target: { ...e.target, value: safeValue },
      } as ChangeEvent<HTMLTextAreaElement>),
    );

  return (
    <div className="w-full">
      <FieldLabel
        htmlFor={fieldId}
        requirement={requirement}
        count={maxCount ? { current: value.length, max: maxCount } : undefined}
      >
        {label}
      </FieldLabel>
      <textarea
        data-testid={dataTestId}
        {...props}
        id={fieldId}
        value={value}
        readOnly={disabled || readOnly}
        aria-disabled={disabled || undefined}
        aria-required={requirement === 'required' || undefined}
        aria-invalid={!!isError}
        aria-describedby={
          [props['aria-describedby'], isError && errorId]
            .filter(Boolean)
            .join(' ') || undefined
        }
        onChange={handleSecureChange}
        className={cn(
          'block field-sizing-content min-h-[106px] w-full resize-none rounded-[10px] bg-field p-3.5 text-base leading-normal text-ink ring-1 ring-hair ring-inset placeholder:text-ink-muted focus:ring-2 focus:ring-cta focus:outline-none aria-disabled:opacity-60',
          isError && 'ring-danger focus:ring-danger',
          className,
        )}
      />
      <FieldError id={errorId}>{isError}</FieldError>
    </div>
  );
}
