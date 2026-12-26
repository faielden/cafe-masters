'use client';

import React, {
  useEffect,
  useEffectEvent,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { Eye, EyeOff } from 'lucide-react';
import {
  FieldError,
  FieldLabel,
  type IFieldLabel,
} from '@/components/shared/Field';
import { cn } from '@/lib/cn';
import { handleSafeInput } from '@/utils/shared/safeInput';

export interface IInputField
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  requirement?: IFieldLabel['requirement'];
  dataTestId?: string;
  isError?: string;
  errorResponseMessage?: string | null;
  customClassName?: string;
  disabled: boolean;
  hasXSSProtection?: boolean;
}

/** 폼 공통 Input Field
 * @props label 라벨 텍스트
 * @props requirement 라벨 옆의 필수·선택 표시
 * @props type password면 보기 버튼이 함께 나옵니다
 * @props isError 입력 규칙에 어긋날 때의 문구
 * @props errorResponseMessage 서버가 돌려준 오류 문구. isError보다 먼저 보여 줍니다
 * @props disabled 제출하는 동안처럼 잠깐 막을 때. 초점을 잃지 않도록 읽기 전용으로 만듭니다
 * @props hasXSSProtection XSS 보호 활성화 여부 (기본값: true)
 * @props ...props 나머지 인풋 속성
 * @description 소수점 입력시 스핀버튼 숨김 적용됨, XSS 보호 기능 내장.
 * 화면이 준비되기 전에 채운 값(자동 완성 포함)도 폼에 전합니다
 */
const InputField = React.forwardRef<HTMLInputElement, IInputField>(
  (
    {
      label,
      requirement,
      dataTestId,
      id,
      type,
      isError,
      errorResponseMessage,
      customClassName,
      disabled,
      readOnly,
      hasXSSProtection = true,
      onChange,
      ...props
    },
    ref,
  ) => {
    const fallbackId = useId();
    const inputId = id ?? fallbackId;
    const errorId = `${inputId}-error`;

    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    const inputRef = useRef<HTMLInputElement>(null);
    useImperativeHandle(ref, () => inputRef.current!);

    const isPassword = type === 'password';
    const error = errorResponseMessage || isError;

    const handleSecureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!hasXSSProtection) return onChange?.(e);

      handleSafeInput(e.target.value, value =>
        onChange?.({
          ...e,
          target: { ...e.target, value },
        } as React.ChangeEvent<HTMLInputElement>),
      );
    };

    /* 준비되기 전에 채운 값은 화면에만 있고 폼은 비어 있습니다. 그대로 두면 제출할 때 지워집니다 */
    const syncFilledValue = useEffectEvent(() => {
      const input = inputRef.current;
      if (input && props.value !== undefined && input.value !== props.value)
        handleSecureChange({
          target: input,
        } as React.ChangeEvent<HTMLInputElement>);
    });
    useEffect(() => syncFilledValue(), []);

    return (
      <div className="w-full">
        {label && (
          <FieldLabel htmlFor={inputId} requirement={requirement}>
            {label}
          </FieldLabel>
        )}
        <div className="relative">
          <input
            data-testid={dataTestId}
            {...props}
            ref={inputRef}
            type={isPassword && isPasswordVisible ? 'text' : type}
            id={inputId}
            readOnly={disabled || readOnly}
            aria-disabled={disabled || undefined}
            aria-required={requirement === 'required' || undefined}
            aria-invalid={!!error}
            aria-describedby={
              [props['aria-describedby'], error && errorId]
                .filter(Boolean)
                .join(' ') || undefined
            }
            onChange={handleSecureChange}
            className={cn(
              'block h-13 w-full rounded-[10px] bg-field px-3.5 text-base text-ink ring-1 ring-hair ring-inset placeholder:text-ink-muted focus:ring-2 focus:ring-cta focus:outline-none aria-disabled:opacity-60 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
              isPassword && 'pr-13',
              error && 'ring-danger focus:ring-danger',
              customClassName,
            )}
          />
          {isPassword && (
            <button
              type="button"
              aria-label="비밀번호 보기"
              aria-pressed={isPasswordVisible}
              onClick={() => setIsPasswordVisible(prev => !prev)}
              className="absolute top-1 right-1 flex size-11 cursor-pointer items-center justify-center text-ink-muted"
            >
              {isPasswordVisible ? (
                <Eye aria-hidden className="size-[22px]" />
              ) : (
                <EyeOff aria-hidden className="size-[22px]" />
              )}
            </button>
          )}
        </div>
        <FieldError id={errorId}>{error}</FieldError>
      </div>
    );
  },
);

InputField.displayName = 'InputField';

export default InputField;
