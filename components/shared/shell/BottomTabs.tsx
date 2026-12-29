'use client';

import Link from 'next/link';
import { LayoutGrid, MapPin } from 'lucide-react';
import { usePathMatcher } from '@/hooks/ui/usePathMatcher';
import { APP_PATHS } from '@/lib/paths';

function PackIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinejoin="round"
      className="size-6"
    >
      <path d="M6 3h12v18H6zM6 7.5h12" />
    </svg>
  );
}

/** 하단 탭. 높이(--tabs-height)는 AppShell이 정합니다 */
export default function BottomTabs() {
  const { isCollect, isCollection, isMap, isProfile } = usePathMatcher();

  const tabs = [
    {
      href: APP_PATHS.COLLECT,
      label: '수집',
      icon: <PackIcon />,
      isCurrent: isCollect,
    },
    {
      href: APP_PATHS.COLLECTION,
      label: '컬렉션',
      icon: <LayoutGrid aria-hidden strokeWidth={1.8} />,
      isCurrent: isCollection || isProfile,
    },
    {
      href: APP_PATHS.MAP,
      label: '지도',
      icon: <MapPin aria-hidden strokeWidth={1.8} />,
      isCurrent: isMap,
    },
  ];

  return (
    <nav
      aria-label="하단 탭"
      className="pointer-events-auto relative flex h-(--tabs-height) shrink-0 justify-around border-t border-line/60 bg-tabbar px-5 pt-1.5"
    >
      {tabs.map(({ href, label, icon, isCurrent }) => (
        <Link
          key={href}
          href={href}
          aria-current={isCurrent ? 'page' : undefined}
          className="flex h-12 w-[88px] flex-col items-center justify-center gap-[3px] text-[12.5px] leading-none font-semibold text-ink-muted aria-[current=page]:text-ink"
        >
          {icon}
          {label}
        </Link>
      ))}
    </nav>
  );
}
