'use client';

import { useId } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { APP_PATHS, EXTERNAL_PATHS } from '@/lib/paths';
import { useUIStore } from '@/stores';

const THEMES = [
  { label: '라이트', isDark: false },
  { label: '다크', isDark: true },
];

const LINKS = [
  { label: '사용 방법', href: EXTERNAL_PATHS.USER_MANUAL },
  { label: '의견 보내기', href: EXTERNAL_PATHS.GOOGLE_FORM_FEEDBACK },
  { label: '버그 제보', href: EXTERNAL_PATHS.GOOGLE_FORM_BUG_REPORT },
  { label: '인스타그램', href: EXTERNAL_PATHS.INSTAGRAM },
];

const ROW_CLASS =
  'flex h-[54px] items-center justify-between border-t border-line text-[16.5px] font-semibold';

/** 테마와 링크. 로그인하지 않아도 보입니다 */
export default function ProfileSettings() {
  const isDarkTheme = useUIStore(state => state.isDarkTheme);
  const setIsDarkTheme = useUIStore(state => state.setIsDarkTheme);

  const id = useId();

  return (
    <>
      <div className="flex items-center justify-between py-2 text-[16.5px] font-semibold">
        <span id={id}>화면 테마</span>
        <div
          role="radiogroup"
          aria-labelledby={id}
          className="flex rounded-[10px] bg-pocket p-[3px]"
        >
          {THEMES.map(({ label, isDark }) => (
            <label
              key={label}
              className="relative flex h-11 cursor-pointer items-center rounded-[7px] px-[15px] text-[15px] text-ink-muted outline-offset-2 outline-ink has-checked:bg-cta has-checked:text-cta-ink has-focus-visible:outline-2"
            >
              <input
                type="radio"
                name={`${id}-theme`}
                checked={isDark === isDarkTheme}
                /* 고르지 않은 쪽을 눌렀을 때만 불리므로 뒤집으면 고른 테마가 됩니다 */
                onChange={setIsDarkTheme}
                className="sr-only"
              />
              {label}
            </label>
          ))}
        </div>
      </div>

      <ul>
        {LINKS.map(({ label, href }) => (
          <li key={label}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={ROW_CLASS}
            >
              <span>
                {label}
                <span className="sr-only"> (새 탭)</span>
              </span>
              <ArrowUpRight
                aria-hidden
                strokeWidth={1.8}
                className="size-[19px] text-ink-muted"
              />
            </a>
          </li>
        ))}
        <li>
          <Link href={APP_PATHS.PRIVACY} className={ROW_CLASS}>
            개인정보 처리방침
          </Link>
        </li>
      </ul>
    </>
  );
}
