import type { ReactNode } from 'react';
import { Pencil } from 'lucide-react';
import AvatarImage from '@/components/profile/AvatarImage';
import Pocket from '@/components/shared/card/Pocket';
import { cn } from '@/lib/cn';
import type { Tier } from '@/types/shared/tier';
import type { AvatarKey } from '@/types/supabase/user';
import { AVATAR_LABELS } from '@/utils/constants/avatars';

export interface INameTag {
  avatar: AvatarKey;
  nickname: string;
  /** 카드 수를 아직 모르면 비웁니다 */
  tier?: Tier;
  /** 아래 줄에 적는 카드 수와 날짜 */
  footer?: ReactNode;
  /** 있으면 캐릭터가 버튼이 됩니다 */
  onAvatarAction?: () => void;
  /** 있으면 티어가 버튼이 됩니다 */
  onTierAction?: () => void;
}

const TIER_CLASS =
  'mt-[7px] inline-block rounded-[5px] bg-[#d8b36a] px-[9px] pt-0.5 pb-[3px] font-dunggeunmo text-[17px] leading-tight text-[#1c2233]';
const FOCUS_CLASS =
  'cursor-pointer outline-offset-2 outline-[#ede6d0] focus-visible:outline-2';

/**
 * 바인더 주인의 이름표
 * @description 팩처럼 포켓에 꽂힌 물건이라 테마가 바뀌어도 색이 같습니다.
 */
export default function NameTag({
  avatar,
  nickname,
  tier,
  footer,
  onAvatarAction,
  onTierAction,
}: INameTag) {
  return (
    <Pocket className="rounded-[14px] p-[9px] pb-[11px]">
      <div
        className={cn(
          'flex min-h-28 flex-col justify-center rounded-[9px] bg-[#1c2233] bg-[radial-gradient(#33405f_1.3px,transparent_1.6px)] bg-size-[21px_21px] px-[18px] py-3.5 text-[#ede6d0] shadow-[0_3px_10px_rgba(10,14,26,.35)]',
          footer && 'min-h-[186px] justify-between gap-4 pt-[18px]',
        )}
      >
        <div className="flex items-center gap-4">
          {onAvatarAction ? (
            <button
              type="button"
              aria-label={`캐릭터 바꾸기, 지금은 ${AVATAR_LABELS[avatar]}`}
              onClick={onAvatarAction}
              className={cn('relative shrink-0 rounded-lg', FOCUS_CLASS)}
            >
              <AvatarImage avatar={avatar} />
              <span className="absolute -right-[7px] -bottom-[7px] flex size-[30px] items-center justify-center rounded-full border-3 border-[#1c2233] bg-[#ede6d0] text-[#1c2233]">
                <Pencil aria-hidden className="size-[13px]" />
              </span>
            </button>
          ) : (
            <AvatarImage
              avatar={avatar}
              alt={AVATAR_LABELS[avatar]}
              className="shrink-0"
            />
          )}

          <div className="min-w-0">
            <p className="line-clamp-2 min-h-7 text-[22px] leading-7 font-bold tracking-[-.01em] wrap-anywhere">
              {nickname}
            </p>
            {tier &&
              (onTierAction ? (
                <button
                  type="button"
                  aria-label={`${tier}, 티어 기준 보기`}
                  onClick={onTierAction}
                  /* 누르는 영역만 44px로 넓힙니다 */
                  className={cn(
                    'relative before:absolute before:-inset-x-2 before:-inset-y-2.5',
                    TIER_CLASS,
                    FOCUS_CLASS,
                  )}
                >
                  {tier}
                </button>
              ) : (
                <span className={TIER_CLASS}>{tier}</span>
              ))}
          </div>
        </div>

        {footer && (
          <div className="flex flex-wrap items-center justify-between gap-x-4 border-t border-dashed border-[#4a5a85] pt-3 text-[14.5px] text-[#aab4cb]">
            {footer}
          </div>
        )}
      </div>
    </Pocket>
  );
}
