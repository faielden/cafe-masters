/** 마스터즈 월드 티어 */
export type Tier = 'BEGINNER' | 'JUNIOR' | 'SENIOR' | 'EXPERT' | 'MASTER';

/** 티어의 기준 */
export interface ITierRange {
  tier: Tier;
  /** 이 티어가 되는 카드 수 */
  minCount: number;
  range: string;
}
