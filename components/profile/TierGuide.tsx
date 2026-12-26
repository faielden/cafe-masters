import type { Tier } from '@/types/shared/tier';
import { TIER_RANGES } from '@/utils/shared/tier';

export interface ITierGuide {
  /** 카드 수를 아직 모르면 비웁니다 */
  currentTier?: Tier;
}

/** 티어의 기준 5단계 */
export default function TierGuide({ currentTier }: ITierGuide) {
  return (
    <>
      <p className="pb-2.5 text-base text-ink-muted">
        모은 카드 수에 따라 정해집니다
      </p>
      <ul className="-mx-1.5">
        {TIER_RANGES.map(({ tier, range }) => (
          <li
            key={tier}
            aria-current={tier === currentTier || undefined}
            className="group flex h-13 items-center justify-between rounded-[10px] px-3.5 text-base aria-[current]:bg-cta aria-[current]:text-cta-ink"
          >
            <span className="font-dunggeunmo text-lg">{tier}</span>
            <span className="text-ink-muted group-aria-[current]:text-cta-ink">
              {range}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
