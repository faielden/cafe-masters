export const recommendationCafeQuery = {
    all: () => ['recommendationCafe'],
    detail: (id: number) => ['recommendationCafe', 'detail', id],
} as const;
