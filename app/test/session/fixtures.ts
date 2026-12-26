import type { ISupabaseBookmarkCafe } from '@/types/supabase/bookmark';
import type { ISupabaseCollectionCafe } from '@/types/supabase/collection';
import type { ISupabaseRecommendationCafe } from '@/types/supabase/recommendation';
import type { ITestSessionOptions } from '@/app/test/session/options';
import { IMAGE_PATHS } from '@/lib/paths';
import { CATEGORIES } from '@/utils/constants/categories';
import { PLACE_PROVIDER } from '@/utils/constants/place';
import { MATERIAL_ORDER, SEALED_MATERIAL } from '@/utils/shared/card';

/* 저장소가 공개돼 있습니다. 카페 이름, 주소, 글은 모두 지어낸 것이고 장소 ID도 실제로 없는 번호입니다 */

export const TEST_USER = {
  id: '00000000-0000-4000-8000-000000000000',
  email: 'test@example.com',
  nickname: '시험하는 탐험가',
  avatar: 'explorer' as const,
};

/** 시험할 때 쓰는 내 위치. 첫 번째 카페와 미개봉 팩 하나가 200m 안에 있습니다 */
export const TEST_COORDS = { lat: 37.5443, lng: 127.0557 };

const DAY_MS = 24 * 60 * 60 * 1000;
const LAST_VISIT = Date.UTC(2026, 11, 20, 3);

const REGIONS = [
  { address: '서울 성동구', lat: 37.5443, lng: 127.0557 },
  { address: '서울 마포구', lat: 37.5563, lng: 126.9236 },
  { address: '대구 동구', lat: 35.8797, lng: 128.6285 },
  { address: '서울특별시 관악구', lat: 37.4784, lng: 126.9516 },
  { address: '부산 해운대구', lat: 35.1587, lng: 129.1604 },
  { address: '강원특별자치도 강릉시', lat: 37.7956, lng: 128.918 },
  { address: '서울 종로구', lat: 37.579, lng: 126.977 },
  { address: '제주특별자치도 제주시', lat: 33.4996, lng: 126.5312 },
  { address: '경기 수원시 팔달구', lat: 37.2636, lng: 127.0286 },
  { address: '대구 중구', lat: 35.8693, lng: 128.5932 },
  { address: '세종특별자치시', lat: 36.4875, lng: 127.2817 },
];

/* 16개와 7개를 엇갈려 써서 112곳까지 이름이 겹치지 않습니다 */
const NAME_HEADS = [
  '달빛',
  '느린오후',
  '푸른언덕',
  '열두시',
  '종이배',
  '모래시계',
  '구름사다리',
  '낮잠',
  '별서랍',
  '고요한',
  '두번째계절',
  '솔방울',
  '물결',
  '새벽녘',
  '반달',
  '유리병',
];
const NAME_TAILS = [
  '커피바',
  '로스터스',
  '다방',
  '에스프레소',
  '베이크하우스',
  '커피 연구소',
  '찻집',
];

/** 두 줄을 넘는 이름과 한 글자 이름 */
const EDGE_NAMES: Record<number, string> = {
  4: '하루에 한 번만 문을 여는 아주 긴 이름의 카페 로스터리 본점',
  9: '숲',
  15: 'Moonlight Drawer Coffee Roasters',
};

const COMMENTS = [
  '창가 자리에서 보는 골목이 좋았다. 다음에는 오전에 와야지.',
  '',
  '드립을 주문하면 원두를 직접 고를 수 있다.\n두 번째 잔은 할인해 준다.\n의자가 낮아서 오래 앉아 있기는 어렵다.',
  '조용해서 책 읽기 좋다.',
  '비 오는 날에 다시 오고 싶은 곳. 통유리 너머로 작은 마당이 보이고, 마당 한가운데에 오래된 감나무가 있다. 주인이 직접 구운 과자를 커피에 하나씩 얹어 주는데 이게 생각보다 맛있어서 결국 한 봉지를 사 왔다.',
];

const MENUS = [
  '라테, 무화과 타르트',
  '',
  '필터 커피',
  '바닐라 빈 라테, 소금빵, 레몬 케이크',
];

/** 같은 자리에 겹치지 않게 조금씩 흩어 놓습니다. 0번과 1번은 시험 위치에서 200m 안입니다 */
const createPlace = (index: number) => {
  const region = index < 2 ? REGIONS[0] : REGIONS[index % REGIONS.length];
  const scatter = (step: number) =>
    index < 2 ? index * 0.0006 : (((index * step) % 17) - 8) * 0.0023;

  return {
    placeId: 990_000_000 + index,
    name:
      EDGE_NAMES[index] ??
      `${NAME_HEADS[index % NAME_HEADS.length]} ${NAME_TAILS[index % NAME_TAILS.length]}`,
    address: `${region.address} 없는길 ${index + 1}`,
    coordX: region.lng + scatter(5),
    coordY: region.lat + scatter(7),
  };
};

const pickCategories = (index: number) =>
  Array.from(
    { length: index % 4 },
    (_, offset) => CATEGORIES[(index * 3 + offset * 5) % CATEGORIES.length],
  );

const CARD_COUNT = 86;
const DRAWN_MATERIALS = MATERIAL_ORDER.filter(key => key !== SEALED_MATERIAL);
/** 미개봉 팩 네 장. 1번 카페의 것만 시험 위치에서 열 수 있습니다 */
const SEALED_CARDS = [7, 23, 48, 71];
const PHOTOS: Record<number, string> = {
  2: IMAGE_PATHS.POLAROID_IMAGES.CAFE_1,
  14: IMAGE_PATHS.POLAROID_IMAGES.CAFE_4,
  37: IMAGE_PATHS.POLAROID_IMAGES.CAFE_7,
};

/** 0번 카페 6장, 1번 카페 2장, 2번 카페 3장이고 나머지는 한 장씩입니다 */
const getPlaceIndex = (card: number): number => {
  if (card < 6) return 0;
  if (card < 8) return 1;
  if (card < 11) return 2;
  return card - 8;
};

const createCard = (index: number): ISupabaseCollectionCafe => {
  const { placeId, ...place } = createPlace(getPlaceIndex(index));
  const visitedAt = new Date(LAST_VISIT - index * 5.7 * DAY_MS).toISOString();
  const isSealed = SEALED_CARDS.includes(index);

  return {
    ...place,
    id: 1000 - index,
    user_id: TEST_USER.id,
    place_provider: PLACE_PROVIDER,
    place_id: String(placeId),
    image: PHOTOS[index] ?? null,
    ratings: isSealed ? 0 : index % 6,
    material: isSealed ? null : DRAWN_MATERIALS[index % DRAWN_MATERIALS.length],
    drawn_at: isSealed ? null : visitedAt,
    comment: isSealed ? '' : COMMENTS[index % COMMENTS.length],
    eaten_menus: isSealed ? '' : MENUS[index % MENUS.length],
    categories: isSealed ? [] : pickCategories(index),
    created_at: visitedAt,
  };
};

const createCards = (
  todayPlaceId: string | null,
): ISupabaseCollectionCafe[] => {
  const cards = Array.from({ length: CARD_COUNT }, (_, index) =>
    createCard(index),
  );
  if (!todayPlaceId) return cards;

  /* 가장 최근 카드를 오늘 뽑은 것으로 바꿉니다. 실제 장소 ID를 주면 근처 카페와 이어집니다 */
  const now = new Date().toISOString();
  const [latest, ...rest] = cards;
  const place =
    cards.find(({ place_id }) => place_id === todayPlaceId) ?? latest;

  return [
    {
      ...latest,
      name: place.name,
      address: place.address,
      coordX: place.coordX,
      coordY: place.coordY,
      place_id: todayPlaceId,
      drawn_at: now,
      created_at: now,
    },
    ...rest,
  ];
};

/* 모은 카페는 0~77번입니다. 북마크의 앞 네 곳은 모은 카페이기도 합니다 */
const BOOKMARK_PLACES = Array.from({ length: 16 }, (_, index) =>
  index < 4 ? index + 10 : index + 74,
);

/* 추천의 앞 세 곳은 모은 카페, 다음 두 곳은 북마크한 카페이기도 합니다 */
const RECOMMENDATION_PLACES = Array.from({ length: 20 }, (_, index) => {
  if (index < 3) return index + 20;
  if (index < 5) return index + 75;
  return index + 85;
});

const createBookmark = (
  index: number,
  order: number,
): ISupabaseBookmarkCafe => {
  const { placeId, ...place } = createPlace(index);
  return {
    ...place,
    id: placeId,
    user_id: TEST_USER.id,
    created_at: new Date(LAST_VISIT - order * 9 * DAY_MS).toISOString(),
  };
};

const createRecommendation = (
  index: number,
  order: number,
): ISupabaseRecommendationCafe => {
  const { placeId, ...place } = createPlace(index);
  return {
    ...place,
    id: placeId,
    categories: pickCategories(order + 1),
    created_at: new Date(LAST_VISIT - order * 11 * DAY_MS).toISOString(),
  };
};

/** 카드 86장, 북마크 16곳, 추천 20곳 */
export const createFixtures = ({
  isEmpty,
  todayPlaceId,
}: ITestSessionOptions) => ({
  collection: isEmpty ? [] : createCards(todayPlaceId),
  bookmark: isEmpty ? [] : BOOKMARK_PLACES.map(createBookmark),
  recommendation: RECOMMENDATION_PLACES.map(createRecommendation),
});
