import type { IMapPlace } from '@/hooks/kakao-map/useMapPlaces';
import { cn } from '@/lib/cn';
import { IMAGE_PATHS } from '@/lib/paths';
import type { TMapLayer } from '@/stores/filter';
import type { IPlace } from '@/types/shared/place';
import type { ISupabaseCollectionCafe } from '@/types/supabase/collection';
import { getCardDate } from '@/utils/shared/card';
import { getGlossClass, getMaterialClass } from '@/utils/shared/material';

/** 핀과 목록에서 카페를 나타내는 모양. 뒤의 것일수록 나중에 고릅니다 */
export type TPlaceFace =
  | 'card'
  | 'pack'
  | 'bookmark'
  | 'recommendation'
  | 'blank';

const FACE_ORDER: TPlaceFace[] = [
  'card',
  'pack',
  'bookmark',
  'recommendation',
  'blank',
];

export interface IPin {
  place: IPlace;
  face: TPlaceFace;
  /** face가 card일 때 보여 줄 카드. 가장 최근에 뽑은 것입니다 */
  card: ISupabaseCollectionCafe | null;
  /** 미개봉 팩을 포함한 장수 */
  cardCount: number;
}

const ALL_LAYERS: Record<TMapLayer, boolean> = {
  collection: true,
  bookmark: true,
  recommendation: true,
};

/**
 * 카페의 핀
 * @param layers 켜진 필터. 그 안에서 카드 → 미개봉 팩 → 북마크 → 추천 순으로 모양을 고릅니다
 */
export const toPin = (
  { place, cards, isBookmarked, isRecommended }: IMapPlace,
  layers: Record<TMapLayer, boolean> = ALL_LAYERS,
): IPin => {
  const shownCards = layers.collection ? cards : [];
  const card = shownCards.find(({ material }) => material) ?? null;

  const getFace = (): TPlaceFace => {
    if (card) return 'card';
    if (shownCards.length) return 'pack';
    if (layers.bookmark && isBookmarked) return 'bookmark';
    if (layers.recommendation && isRecommended) return 'recommendation';
    return 'blank';
  };

  return { place, face: getFace(), card, cardCount: shownCards.length };
};

/** 내 목록에 없는 카페의 핀 */
export const toBlankPin = (place: IPlace): IPin => ({
  place,
  face: 'blank',
  card: null,
  cardCount: 0,
});

/** 묶을 때 앞에 둘 순서. 카드가 먼저이고, 카드끼리는 최근 것이 먼저입니다. 거리와 상관없어 위치를 다시 재도 같습니다 */
export const comparePins = (a: IPin, b: IPin): number =>
  FACE_ORDER.indexOf(a.face) - FACE_ORDER.indexOf(b.face) ||
  (a.card && b.card
    ? getCardDate(b.card).localeCompare(getCardDate(a.card))
    : 0) ||
  a.place.placeId.localeCompare(b.place.placeId);

const getPinLabel = ({ place, face, cardCount }: IPin): string => {
  const description = {
    card: `모은 카드 ${cardCount}장`,
    pack: cardCount > 1 ? `미개봉 팩 ${cardCount}개` : '미개봉 팩',
    bookmark: '북마크',
    recommendation: '추천',
    blank: '',
  }[face];

  return [place.name, description].filter(Boolean).join(', ');
};

const createElement = (
  className: string,
  ...children: Element[]
): HTMLDivElement => {
  const element = document.createElement('div');
  element.className = className;
  element.append(...children);
  return element;
};

/* lucide의 Bookmark와 ThumbsUp. 핀은 React 밖에서 만들어 컴포넌트를 쓸 수 없습니다 */
const ICON_PATHS = {
  bookmark: ['m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z'],
  recommendation: [
    'M7 10v12',
    'M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z',
  ],
};

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';

const createIcon = (paths: string[]): SVGSVGElement => {
  const svg = document.createElementNS(SVG_NAMESPACE, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.append(
    ...paths.map(d => {
      const path = document.createElementNS(SVG_NAMESPACE, 'path');
      path.setAttribute('d', d);
      return path;
    }),
  );
  return svg;
};

const createFace = ({ face, card }: IPin): HTMLDivElement => {
  if (face === 'card' && card)
    return createElement(
      'map-pin-face cafe-card-frame',
      createElement(
        cn('cafe-card', getMaterialClass(card.material ?? null)),
        createElement(cn('card-gloss', getGlossClass(card.ratings))),
      ),
    );

  if (face === 'pack') {
    const image = document.createElement('img');
    image.src = IMAGE_PATHS.PACK_FRONT;
    image.alt = '';
    return createElement(
      'map-pin-face cafe-card-frame',
      createElement('sealed-pack', image),
    );
  }

  return createElement(
    'map-pin-face map-pin-blank',
    ...(face === 'bookmark' || face === 'recommendation'
      ? [createIcon(ICON_PATHS[face])]
      : []),
  );
};

export interface IPinElement {
  pin: IPin;
  /** 묶인 카페 수. 1이면 묶음이 아닙니다 */
  memberCount: number;
  isPicked: boolean;
}

/**
 * 핀 버튼
 * @description 카페 이름을 HTML로 넣지 않습니다. 글자는 textContent와 속성으로만 넣습니다.
 */
export const createPinElement = ({
  pin,
  memberCount,
  isPicked,
}: IPinElement): HTMLButtonElement => {
  const isCluster = memberCount > 1;
  const face = createFace(pin);

  const button = document.createElement('button');
  button.type = 'button';
  button.className = cn(
    'map-pin',
    isPicked && 'map-pin-picked',
    isCluster && 'map-pin-cluster',
  );
  const label = isCluster
    ? `카페 ${memberCount}곳 묶음, 확대해서 보기`
    : getPinLabel(pin);
  button.setAttribute('aria-label', label);
  button.title = label;
  if (isPicked) button.setAttribute('aria-current', 'true');

  /* 묶음은 같은 카드를 뒤에 두 장 겹친 더미입니다 */
  if (isCluster)
    button.append(
      ...['map-pin-under-2', 'map-pin-under-1'].map(className => {
        const under = face.cloneNode(true) as HTMLDivElement;
        under.classList.add(className);
        return under;
      }),
    );
  button.append(face);

  const count = isCluster ? memberCount : pin.cardCount;
  if (count > 1) {
    const badge = document.createElement('span');
    badge.className = 'map-pin-count';
    badge.textContent = String(count);
    button.append(badge);
  }

  return button;
};
