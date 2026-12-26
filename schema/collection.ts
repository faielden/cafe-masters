import { z } from 'zod';

/** 카드에 적는 기록의 규칙. 입력 폼과 서버 액션이 함께 씁니다 */
const recordFields = {
  ratings: z
    .number()
    .int()
    .min(1, '별점을 매기면 저장할 수 있습니다')
    .max(5, '별점은 1~5점입니다'),

  comment: z.string().max(500, '코멘트는 500자까지 적을 수 있습니다'),

  eaten_menus: z.string().max(200, '먹은 메뉴는 200자까지 적을 수 있습니다'),

  /* 목록에서 빠진 예전 값도 저장할 수 있도록 개수와 길이만 봅니다 */
  categories: z.array(z.string().max(50)).max(50),
};

/** 기록 입력 폼
 * @description 별점만 필수입니다. 카드는 수집할 때 이미 만들어져 있고, 이 폼은 그 카드를 채우는 기록입니다.
 */
export const collectionFormSchema = z.object({
  ...recordFields,

  /** 저장된 사진의 주소, 새로 고른 파일, 또는 사진 없음 */
  image: z.union([z.string(), z.instanceof(File)]).nullable(),
});

export type CollectionFormData = z.infer<typeof collectionFormSchema>;

/** 저장할 기록. 바꿀 항목만 넣습니다 */
export const collectionRecordSchema = z
  .object({ ...recordFields, image: z.string().nullable() })
  .partial();

export type CollectionRecord = z.infer<typeof collectionRecordSchema>;
