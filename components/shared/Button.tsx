'use client';

import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/cn';

type ButtonVariant =
  | 'default'
  | 'line'
  | 'ghost'
  | 'cancel'
  | 'disabled'
  | 'auth';

export interface IButtonBase {
  ariaLabel?: string;
  text?: string;
  variant?: ButtonVariant;
  customClassName?: string;
  /** 링크로 쓸 때는 이동하기 전에 부릅니다 */
  onClick?: () => void | Promise<void> | Window | null;
  children?: React.ReactNode;
  dataTestId?: string;
}

export interface IButton extends IButtonBase {
  href?: undefined;
  type?: 'button' | 'submit';
  disabled?: boolean;
  /** 진행 중. 누를 수 없고 pendingText를 보여 줍니다. 누른 버튼의 초점은 그대로 남습니다 */
  isPending?: boolean;
  pendingText?: string;
}

export interface ILinkButton extends IButtonBase {
  /** 이동할 주소. http로 시작하면 새 탭에서 엽니다 */
  href: string;
  type?: never;
  disabled?: never;
  isPending?: never;
  pendingText?: never;
}

const LEGACY_CLASSES =
  'px-4 py-2 rounded-lg bg-button font-semibold text-button-text hover:bg-button-hover disabled:bg-button-disabled disabled:cursor-not-allowed hover-button';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  default:
    'w-full h-14 px-4 rounded-[10px] bg-cta flex items-center justify-center gap-2 text-lg font-bold text-cta-ink',
  line: 'w-full h-14 px-4 rounded-[10px] border-[1.5px] border-hair flex items-center justify-center gap-2 text-lg font-bold text-ink',
  ghost:
    'w-full h-12 px-4 flex items-center justify-center gap-2 text-base font-[550] text-ink-muted',

  /* 아래 셋은 옛 화면이 남아 있는 동안만 씁니다 */
  cancel: `border border-main bg-transparent text-button hover:text-button-text ${LEGACY_CLASSES}`,
  disabled: `bg-button-disabled ${LEGACY_CLASSES}`,
  auth: 'w-full py-4 rounded-xl shadow-md bg-main flex justify-center font-semibold text-white text-2xl transition duration-150 ease-in hover:bg-main-600 disabled:opacity-50 disabled:cursor-not-allowed sm:py-2 sm:text-lg',
};

/**
 * 통합 버튼
 * @param href 있으면 버튼 대신 링크로 그립니다. 다른 탭의 화면으로 가는 버튼은 router.push 대신 이것을 씁니다
 * @param variant default(채움) · line(테두리) · ghost(글자만)
 * @param isPending 진행 중 여부. pendingText가 없으면 원래 문구를 그대로 둡니다
 * @param customClassName 폭이나 높이를 바꿀 때 씁니다. 기본값과 겹치면 이 값이 이깁니다
 */
export default function Button({
  href,
  type = 'button',
  ariaLabel,
  text,
  variant = 'default',
  disabled = false,
  isPending = false,
  pendingText,
  customClassName,
  onClick,
  children,
  dataTestId,
}: IButton | ILinkButton) {
  const className = cn(
    'cursor-pointer transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-45 aria-disabled:cursor-not-allowed aria-disabled:opacity-45',
    VARIANT_CLASSES[variant],
    customClassName,
  );

  if (href)
    return (
      <Link
        href={href}
        aria-label={ariaLabel}
        data-testid={dataTestId}
        onClick={() => void onClick?.()}
        className={className}
        {...(href.startsWith('http') && {
          target: '_blank',
          rel: 'noreferrer',
        })}
      >
        {text || children}
      </Link>
    );

  /* disabled로 막으면 키보드로 누른 사용자의 초점이 사라집니다. 제출 버튼이면 폼 제출도 함께 막힙니다 */
  const handleClick = (event: React.MouseEvent) => {
    if (isPending) return event.preventDefault();
    onClick?.();
  };

  return (
    <button
      type={type}
      aria-label={ariaLabel}
      aria-busy={isPending || undefined}
      aria-disabled={isPending || undefined}
      data-testid={dataTestId}
      disabled={disabled || variant === 'disabled'}
      onClick={handleClick}
      className={className}
    >
      {(isPending && pendingText) || text || children}
    </button>
  );
}
