export const collectionCafeQuery = {
    all: (user_id: string) => ['collectionCafe', user_id],
    /** 카드의 기록 저장(mutation). 저장 중인 값을 목록에 함께 보여 줄 때 이 key로 찾습니다 */
    update: () => ['updateCollectionCafe'],
} as const;
