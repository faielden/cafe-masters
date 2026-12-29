import type { ISupabaseCollectionCafe } from '@/types/supabase/collection';
import { formatCollectedDate } from '@/utils/shared/date';
import {
  ARCHIVE_MATERIAL,
  LABRADORITE_MATERIAL,
  type DrawnMaterial,
} from '@/utils/shared/material';

/** 재질이 없는 미개봉 카드를 목록·필터에서 가리키는 값. DB에는 null로 저장됩니다 */
export const SEALED_MATERIAL = 'sealed';

export type MaterialKey =
  | DrawnMaterial
  | typeof ARCHIVE_MATERIAL
  | typeof SEALED_MATERIAL;

/** 재질의 한글 이름 */
export const MATERIAL_LABELS: Record<MaterialKey, string> = {
  obsidian: '흑요석',
  amethyst: '자수정',
  emerald: '에메랄드',
  gold: '금',
  amber: '호박',
  mica: '운모',
  [LABRADORITE_MATERIAL]: '라브라도라이트',
  [ARCHIVE_MATERIAL]: '아카이브',
  [SEALED_MATERIAL]: '미개봉',
};

/** 등급 높은 순서. 확률로 뽑지 않는 라브라도라이트부터는 등급 밖입니다 */
export const MATERIAL_ORDER: MaterialKey[] = [
  'obsidian',
  'amethyst',
  'emerald',
  'gold',
  'amber',
  'mica',
  LABRADORITE_MATERIAL,
  ARCHIVE_MATERIAL,
  SEALED_MATERIAL,
];

/**
 * 카드의 날짜
 * @description 뽑은 날이고, 미개봉만 담은 날입니다. 개봉은 카페 200m 안에서만 되므로
 * 뽑은 날이 실제로 그 카페에 간 날입니다. 표시·정렬·월 묶음이 모두 이 값을 씁니다.
 */
export const getCardDate = ({
  drawn_at,
  created_at,
}: Pick<ISupabaseCollectionCafe, 'drawn_at' | 'created_at'>): string =>
  drawn_at ?? created_at;

/**
 * 오늘(KST) 뽑은 카드인지. 같은 카페는 하루에 한 번만 뽑을 수 있습니다
 * @description 안에서 시각을 읽으면 React Compiler가 결과를 기억해 자정이 지나도 바뀌지 않습니다.
 * @param today useToday의 값
 */
export const isDrawnToday = (
  { drawn_at }: Pick<ISupabaseCollectionCafe, 'drawn_at'>,
  today: string,
): boolean => !!drawn_at && formatCollectedDate(drawn_at) === today;

/** 짧은 시·도 이름. 강원특별자치도 → 강원, 서울특별시 → 서울 */
export const formatProvince = (address: string): string =>
  address
    .trim()
    .split(/\s+/)[0]
    .replace(/(특별자치도|특별자치시|특별시|광역시)$/, '');

/**
 * 카드에 적는 짧은 지역 이름
 * @description 서울은 구만(관악구), 그 외에는 앞의 두 마디(대구 동구, 강원 강릉시)입니다.
 * 세종은 구와 군이 없어 두 번째 마디가 길 이름이므로 뺍니다.
 */
export const formatRegion = (address: string): string => {
  const province = formatProvince(address);
  const district = address.trim().split(/\s+/)[1];

  if (province === '세종' || !district) return province;

  return province === '서울' ? district : `${province} ${district}`;
};
