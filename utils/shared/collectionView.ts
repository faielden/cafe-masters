import type { ICollectionFilter, TCollectionSort } from '@/stores/filter';
import type { ISupabaseCollectionCafe } from '@/types/supabase/collection';
import {
  formatProvince,
  getCardDate,
  MATERIAL_LABELS,
  MATERIAL_ORDER,
  SEALED_MATERIAL,
  type MaterialKey,
} from '@/utils/shared/card';
import { formatCollectedDate } from '@/utils/shared/date';

/* 컬렉션 목록을 만드는 순수 함수. 거르기 → 정렬 → 묶기 순서로 씁니다 */

/** 바인더의 한 묶음. 월 또는 재질입니다 */
export interface ICardGroup {
  title: string;
  /** 이번 달만 두 장씩 크게 꽂습니다 */
  isThisMonth: boolean;
  cards: ISupabaseCollectionCafe[];
}

/** 필터의 항목과 전체 컬렉션에서의 장수 */
export interface IFilterOption<T> {
  value: T;
  count: number;
}

export interface IFilterOptions {
  materials: IFilterOption<MaterialKey>[];
  regions: IFilterOption<string>[];
  ratings: IFilterOption<number>[];
}

export const EMPTY_FILTER: ICollectionFilter = {
  materials: [],
  regions: [],
  ratings: [],
};

/** 5점부터 1점, 그다음 별점 없음(0) */
const RATING_ORDER = [5, 4, 3, 2, 1, 0];

/** 등급순에서 이웃한 재질을 합칠 때 한 줄에 들어가는 장수 */
const GRADE_ROW_SIZE = 3;

const getMaterialKey = ({ material }: ISupabaseCollectionCafe): MaterialKey =>
  (material as MaterialKey | null | undefined) ?? SEALED_MATERIAL;

export const hasFilter = ({
  materials,
  regions,
  ratings,
}: ICollectionFilter): boolean =>
  materials.length + regions.length + ratings.length > 0;

/** 같은 종류 안에서는 '또는', 종류끼리는 '그리고'입니다 */
export const filterCards = (
  cards: ISupabaseCollectionCafe[],
  { materials, regions, ratings }: ICollectionFilter,
): ISupabaseCollectionCafe[] =>
  cards.filter(
    card =>
      (!materials.length || materials.includes(getMaterialKey(card))) &&
      (!regions.length || regions.includes(formatProvince(card.address))) &&
      (!ratings.length || ratings.includes(card.ratings ?? 0)),
  );

/** 띄어쓰기와 대소문자를 가리지 않습니다 */
const normalizeName = (name: string): string =>
  name.replace(/\s+/g, '').toLowerCase();

export const searchCards = (
  cards: ISupabaseCollectionCafe[],
  keyword: string,
): ISupabaseCollectionCafe[] =>
  cards.filter(({ name }) =>
    normalizeName(name).includes(normalizeName(keyword)),
  );

const getTime = (card: ISupabaseCollectionCafe): number =>
  Date.parse(getCardDate(card));

const compareLatest = (
  a: ISupabaseCollectionCafe,
  b: ISupabaseCollectionCafe,
): number => getTime(b) - getTime(a) || b.id - a.id;

const COMPARATORS: Record<TCollectionSort, typeof compareLatest> = {
  latest: compareLatest,
  oldest: (a, b) => getTime(a) - getTime(b) || b.id - a.id,
  grade: (a, b) =>
    MATERIAL_ORDER.indexOf(getMaterialKey(a)) -
      MATERIAL_ORDER.indexOf(getMaterialKey(b)) || compareLatest(a, b),
};

export const sortCards = (
  cards: ISupabaseCollectionCafe[],
  sort: TCollectionSort,
): ISupabaseCollectionCafe[] => cards.toSorted(COMPARATORS[sort]);

/** 2026.12.27 → 2026년 12월 */
const formatMonth = (date: string): string => {
  const [year, month] = date.split('.');
  return `${year}년 ${Number(month)}월`;
};

const groupByMonth = (
  cards: ISupabaseCollectionCafe[],
  today: string,
): ICardGroup[] => {
  const thisMonth = formatMonth(today);
  const groups: ICardGroup[] = [];

  cards.forEach(card => {
    const title = formatMonth(formatCollectedDate(getCardDate(card)));
    const last = groups.at(-1);

    if (last?.title === title) last.cards.push(card);
    else
      groups.push({ title, isThisMonth: title === thisMonth, cards: [card] });
  });

  return groups;
};

/** 장수가 적은 이웃 재질은 합쳐서 한 줄에 놓고 제목에 이름을 나열합니다 */
const groupByMaterial = (cards: ISupabaseCollectionCafe[]): ICardGroup[] => {
  const groups: ICardGroup[] = [];

  MATERIAL_ORDER.forEach(material => {
    const matched = cards.filter(card => getMaterialKey(card) === material);
    if (!matched.length) return;

    const label = MATERIAL_LABELS[material];
    const last = groups.at(-1);

    if (last && last.cards.length + matched.length <= GRADE_ROW_SIZE) {
      last.title += `, ${label}`;
      last.cards.push(...matched);
    } else groups.push({ title: label, isThisMonth: false, cards: matched });
  });

  return groups;
};

/**
 * 정렬한 카드를 바인더의 묶음으로 나눕니다
 * @description 최신순과 오래된 순은 월(KST)별, 등급순은 재질별입니다.
 * @param today useToday의 값. 여기서 직접 구하면 React Compiler가 기억해 월이 바뀌어도 그대로입니다
 */
export const groupCards = (
  sortedCards: ISupabaseCollectionCafe[],
  sort: TCollectionSort,
  today: string,
): ICardGroup[] =>
  sort === 'grade'
    ? groupByMaterial(sortedCards)
    : groupByMonth(sortedCards, today);

/** 다음 카드가 꽂힐 자리를 둘 수 있도록, 이번 달 묶음을 맨 앞에 반드시 둡니다 */
export const withThisMonth = (
  groups: ICardGroup[],
  today: string,
): ICardGroup[] =>
  groups[0]?.isThisMonth
    ? groups
    : [{ title: formatMonth(today), isThisMonth: true, cards: [] }, ...groups];

/** 뽑은 카드 중 가장 최근 것. 데스크톱에서 고른 카드가 없을 때 크게 보여 줍니다 */
export const findLatestDrawnCard = (
  cards: ISupabaseCollectionCafe[],
): ISupabaseCollectionCafe | undefined =>
  cards.filter(({ material }) => material).toSorted(compareLatest)[0];

/** 필터 창의 항목. 지역은 가진 것만, 장수가 많은 순입니다 */
export const getFilterOptions = (
  cards: ISupabaseCollectionCafe[],
): IFilterOptions => {
  const regionCounts = new Map<string, number>();
  cards.forEach(({ address }) => {
    const region = formatProvince(address);
    regionCounts.set(region, (regionCounts.get(region) ?? 0) + 1);
  });

  return {
    materials: MATERIAL_ORDER.map(value => ({
      value,
      count: cards.filter(card => getMaterialKey(card) === value).length,
    })),
    regions: [...regionCounts]
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value)),
    ratings: RATING_ORDER.map(value => ({
      value,
      count: cards.filter(({ ratings }) => (ratings ?? 0) === value).length,
    })),
  };
};

export const formatRatingOption = (rating: number): string =>
  rating ? `${rating}점` : '별점 없음';
