import type { ReactNode } from 'react';
import Link from 'next/link';
import { Search, UserRound } from 'lucide-react';
import ScreenHeader from '@/components/shared/ScreenHeader';
import { APP_PATHS } from '@/lib/paths';

export interface ICollectLayout {
  title?: string;
  /** 오른쪽 위의 찾기와 프로필 */
  hasActions?: boolean;
  /** 팩이나 카드가 꽂힌 포켓 */
  hero: ReactNode;
  children?: ReactNode;
}

/** 큰 포켓의 여백. 가운데에 놓이는 팩과 카드의 폭이 --hero-width가 됩니다 */
export const HERO_POCKET_CLASS =
  'rounded-[14px] px-[calc((100%-var(--hero-width))/2)] pt-[18px] pb-[22px]';

const ICON_LINK_CLASS = 'flex size-11 items-center justify-center';

/**
 * 수집 탭의 틀
 * @description 팩은 폭 196px이 기본이고, 화면이 낮으면 버튼까지 스크롤 없이 보이도록 줄어듭니다.
 * 16rem은 포켓의 여백, 두 줄 이름과 설명, 버튼이 차지하는 높이입니다.
 */
export default function CollectLayout({
  title,
  hasActions = false,
  hero,
  children,
}: ICollectLayout) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ScreenHeader title={title}>
        {hasActions && (
          <>
            <Link
              href={APP_PATHS.MAP_SEARCH()}
              aria-label="카페 이름으로 찾기"
              className={ICON_LINK_CLASS}
            >
              <Search aria-hidden strokeWidth={1.8} />
            </Link>
            <Link
              href={APP_PATHS.PROFILE}
              aria-label="프로필"
              className={ICON_LINK_CLASS}
            >
              <UserRound aria-hidden strokeWidth={1.8} />
            </Link>
          </>
        )}
      </ScreenHeader>
      <div className="[container-type:size] min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="px-[22px] pt-1 pb-5 [--hero-width:calc(clamp(9rem,100cqh-16rem,16.45rem)*1024/1373)]">
          {hero}
          {children}
        </div>
      </div>
    </div>
  );
}
