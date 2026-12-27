import type { ITierRange, Tier } from '@/types/shared/tier';

/** 티어의 기준. 낮은 순서입니다 */
export const TIER_RANGES: ITierRange[] = [
  { tier: 'BEGINNER', minCount: 0, range: '0~9장' },
  { tier: 'JUNIOR', minCount: 10, range: '10~19장' },
  { tier: 'SENIOR', minCount: 20, range: '20~29장' },
  { tier: 'EXPERT', minCount: 30, range: '30~39장' },
  { tier: 'MASTER', minCount: 40, range: '40장 이상' },
];

/** 모은 카드 수로 정해지는 티어 */
export const getTier = (cardCount: number): Tier =>
  TIER_RANGES.findLast(({ minCount }) => cardCount >= minCount)?.tier ??
  'BEGINNER';
