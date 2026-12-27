'use client';

import { useId, type Ref } from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/cn';

const RATINGS = [1, 2, 3, 4, 5];

export interface IStars {
  ratings: number;
  className?: string;
}

/** 별점 보기 */
export default function Stars({ ratings, className }: IStars) {
  return (
    <div
      role="img"
      aria-label={`별점 ${ratings}점`}
      className={cn('flex gap-1', className)}
    >
      {RATINGS.map(value => (
        <Star
          key={value}
          aria-hidden
          strokeWidth={1.5}
          fill={value <= ratings ? 'currentColor' : 'none'}
          className="size-[26px]"
        />
      ))}
    </div>
  );
}

export interface IStarsInput {
  /** 고른 별점. 0이면 아직 고르지 않은 상태입니다 */
  value: number;
  onChangeAction: (value: number) => void;
  /** 별점을 받는 대상. 라벨이 따로 있으면 labelledBy를 씁니다 */
  ariaLabel?: string;
  labelledBy?: string;
  /** 오류 문구(FieldError)의 id */
  errorId?: string;
  isInvalid?: boolean;
  /** 라벨의 '필수' 표시는 글자라서 화면 낭독기에 따로 알립니다 */
  isRequired?: boolean;
  disabled?: boolean;
  /** 폼이 오류가 난 자리로 초점을 옮길 때 씁니다 */
  ref?: Ref<HTMLInputElement>;
  className?: string;
}

/**
 * 별점 입력
 * @description 네이티브 라디오라서 방향키로 고를 수 있습니다. 라디오는 화면에서만 감춥니다.
 */
export function StarsInput({
  value,
  onChangeAction,
  ariaLabel,
  labelledBy,
  errorId,
  isInvalid = false,
  isRequired = false,
  disabled = false,
  ref,
  className,
}: IStarsInput) {
  const name = useId();

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      aria-labelledby={labelledBy}
      aria-describedby={errorId}
      aria-invalid={isInvalid || undefined}
      aria-required={isRequired || undefined}
      className={cn('flex', isInvalid && 'text-danger', className)}
    >
      {RATINGS.map(rating => (
        <label
          key={rating}
          className="relative flex size-12 cursor-pointer items-center justify-center rounded-lg has-focus-visible:outline-2 has-focus-visible:outline-ink has-disabled:cursor-not-allowed"
        >
          <input
            ref={rating === (value || 1) ? ref : undefined}
            type="radio"
            name={name}
            value={rating}
            checked={rating === value}
            disabled={disabled}
            onChange={() => onChangeAction(rating)}
            className="sr-only"
          />
          <span className="sr-only">{rating}점</span>
          <Star
            aria-hidden
            strokeWidth={1.3}
            fill={rating <= value ? 'currentColor' : 'none'}
            className="size-10"
          />
        </label>
      ))}
    </div>
  );
}
